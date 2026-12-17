const {
  onCall,
  onRequest,
  HttpsError,
} = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { createHmac, timingSafeEqual, randomUUID } = require("node:crypto");
initializeApp();
const db = getFirestore();
const site = "https://4everyung.vercel.app/shop/pay/";
const valid = (v) => typeof v === "string" && /^[a-zA-Z0-9_-]{16,80}$/.test(v);
exports.invoice = onCall(
  { secrets: ["YOCO_SECRET_KEY"] },
  async ({ auth, data }) => {
    if (
      !auth ||
      !valid(data?.id) ||
      (await db.doc("admins/" + auth.uid).get()).get("active") !== true
    )
      throw new HttpsError("permission-denied", "Admin only");
    const order = db.doc("orders/" + data.id);
    const amount = Math.round(data.amount * 100);
    const token = await db.runTransaction(async (tx) => {
      const o = (await tx.get(order)).data();
      if (
        !o ||
        o.paid ||
        o.status === "Cancelled" ||
        !Number.isSafeInteger(amount) ||
        amount < 200 ||
        amount / 100 !== o.amount
      )
        throw new HttpsError(
          "failed-precondition",
          "Save the agreed total first.",
        );
      if (o.invoice) return o.invoice;
      const id = randomUUID();
      tx.update(order, { invoice: id });
      tx.create(db.doc("invoices/" + id), { amount, orderId: order.id });
      return id;
    });
    const ref = db.doc("invoices/" + token);
    let invoice = (await ref.get()).data();
    if (!invoice.checkout) {
      const response = await fetch("https://payments.yoco.com/api/checkouts", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + process.env.YOCO_SECRET_KEY,
          "Idempotency-Key": token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          currency: "ZAR",
          metadata: { invoiceId: token },
          successUrl: site + "?result=return",
          cancelUrl: site + "#" + token,
          failureUrl: site + "#" + token,
        }),
      });
      if (!response.ok) throw new HttpsError("unavailable", "Yoco unavailable");
      const c = await response.json();
      if (
        !c.id ||
        c.processingMode !== (process.env.YOCO_MODE || "live") ||
        c.amount !== amount ||
        c.currency !== "ZAR" ||
        !/^https:\/\/([a-z0-9-]+\.)*yoco\.com\//i.test(c.redirectUrl)
      )
        throw new HttpsError("internal", "Invalid checkout");
      await ref.update({
        checkout: c.id,
        url: c.redirectUrl,
        mode: c.processingMode,
      });
    }
    return { link: site + "#" + token };
  },
);
exports.openInvoice = onCall(async ({ data }) => {
  if (valid(data?.token)) {
    const i = (await db.doc("invoices/" + data.token).get()).data();
    if (i?.url && !i.payment) {
      const o = (await db.doc("orders/" + i.orderId).get()).data();
      if (
        o?.invoice === data.token &&
        !o.paid &&
        o.status !== "Cancelled" &&
        o.amount === i.amount / 100
      )
        return { url: i.url, amount: o.amount };
    }
  }
  throw new HttpsError("not-found", "Payment unavailable");
});
exports.yocoWebhook = onRequest(
  { secrets: ["YOCO_WEBHOOK_SECRET"] },
  async (req, res) => {
    const ts = req.get("webhook-timestamp"),
      id = req.get("webhook-id");
    if (
      req.method !== "POST" ||
      !id ||
      !/^\d+$/.test(ts) ||
      Math.abs(Date.now() / 1000 - Number(ts)) > 180
    )
      return res.sendStatus(401);
    const mac = createHmac(
      "sha256",
      Buffer.from(process.env.YOCO_WEBHOOK_SECRET.split("_")[1], "base64"),
    )
      .update(id + "." + ts + ".")
      .update(req.rawBody)
      .digest();
    if (
      !(req.get("webhook-signature") || "").split(" ").some((s) => {
        const sig = Buffer.from(s.split(",")[1] || "", "base64");
        return sig.length === mac.length && timingSafeEqual(mac, sig);
      })
    )
      return res.sendStatus(401);
    const p = req.body.payload,
      token = p?.metadata?.invoiceId;
    if (req.body.type !== "payment.succeeded" || !valid(token))
      return res.sendStatus(204);
    await db.runTransaction(async (tx) => {
      const ref = db.doc("invoices/" + token),
        i = (await tx.get(ref)).data();
      if (!i || i.payment) return;
      if (!i.checkout) throw Error("Checkout pending");
      if (
        !p.id ||
        p.status !== "succeeded" ||
        p.amount !== i.amount ||
        p.currency !== "ZAR" ||
        p.mode !== i.mode ||
        p.metadata.checkoutId !== i.checkout
      )
        throw Error("Payment mismatch");
      const order = db.doc("orders/" + i.orderId),
        o = (await tx.get(order)).data();
      if (o.invoice !== token || o.amount !== i.amount / 100 || o.paid)
        throw Error("Reconcile payment");
      tx.update(ref, { payment: p.id });
      tx.update(order, {
        paid: true,
        paidAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        paymentId: p.id,
      });
    });
    res.sendStatus(204);
  },
);
