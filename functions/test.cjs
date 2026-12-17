process.env.YOCO_MODE = "test";
process.env.GCLOUD_PROJECT = "demo-everyung";
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8182";
const crypto = require("node:crypto"),
  assert = require("node:assert/strict");
const key = crypto.randomBytes(32);
process.env.YOCO_WEBHOOK_SECRET = "whsec_" + key.toString("base64");
const f = require("./index");
const db = require("firebase-admin/firestore").getFirestore();
async function run() {
  const id = crypto.randomUUID(),
    order = db.doc("orders/" + id);
  await db.doc("admins/test").set({ active: true });
  await order.set({ amount: 900, paid: false });
  const real = global.fetch;
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      redirectUrl: "https://c.yoco.com/checkout/test",
      id: "co_test",
      amount: 90000,
      currency: "ZAR",
      processingMode: "test",
    }),
  });
  const { link } = await f.invoice.run({
    auth: { uid: "test" },
    data: { id, amount: 900 },
  });
  global.fetch = real;
  const token = link.split("#")[1];
  assert.equal((await f.openInvoice.run({ data: { token } })).amount, 900);
  const body = {
    type: "payment.succeeded",
    payload: {
      id: "payment",
      metadata: { checkoutId: "co_test", invoiceId: token },
      amount: 90000,
      currency: "ZAR",
      mode: "test",
      status: "succeeded",
    },
  };
  const rawBody = Buffer.from(JSON.stringify(body));
  const ts = String(Math.floor(Date.now() / 1000));
  const headers = {
    "webhook-id": "test",
    "webhook-timestamp": ts,
    "webhook-signature": "v1,bad",
  };
  async function send(status) {
    let code;
    await f.yocoWebhook(
      { method: "POST", body, rawBody, get: (k) => headers[k] },
      { sendStatus: (s) => (code = s) },
    );
    assert.equal(code, status);
  }
  await send(401);
  assert.equal((await order.get()).get("paid"), false);
  headers["webhook-signature"] =
    "v1," +
    crypto
      .createHmac("sha256", key)
      .update("test." + ts + ".")
      .update(rawBody)
      .digest("base64");
  await send(204);
  await send(204);
  assert.equal((await order.get()).get("paid"), true);
  await assert.rejects(f.openInvoice.run({ data: { token } }));
  console.log(
    "Mock Yoco checkout, signature rejection, settlement, duplicate and closed link passed",
  );
}
run()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
