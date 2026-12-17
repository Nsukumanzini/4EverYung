"use client";
import { useEffect, useState } from "react";
import { useArt } from "@/lib/useArt";
import { money } from "@/lib/catalog";
import Link from "next/link";
import { works } from "@/museum/src/collection";
import { socials } from "@/lib/portfolio";
import { readCart, saveCart } from "@/lib/dock";
import { submit } from "@/lib/enquiries";
import s from "./Bag.module.css";
export default function Bag({ checkout = false }: { checkout?: boolean }) {
  const { items: catalogue, ready } = useArt();
  const [ids, setIds] = useState<string[]>([]),
    [quote, setQuote] = useState(""),
    [mode, setMode] = useState("Collection"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [receipt, setReceipt] = useState("");
  useEffect(() => {
    const refresh = () => setIds(readCart());
    const url = new URL(location.href),
      add = url.searchParams.get("add");
    if (!checkout && url.searchParams.get("quote")) {
      location.replace("/shop/checkout/" + url.search);
      return;
    }
    setQuote(url.searchParams.get("quote") ?? "");
    const stored = readCart();
    if (add) {
      stored.push(add);
      history.replaceState(null, "", "/shop/order/#order");
    }
    const next = [
      ...new Set(
        stored
          .map(
            (id) => works.find((w) => w.id === id || w.slug === id)?.id ?? id,
          )
          .filter((id): id is string => !!id),
      ),
    ];
    saveCart(next);
    refresh();
    const events = ["cart-change", "storage", "pageshow"];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => events.forEach((e) => window.removeEventListener(e, refresh));
  }, [checkout]);
  const direct = quote && quote !== "cart";
  const cart = catalogue.filter((w) =>
    direct ? w.id === quote : ids.includes(w.id),
  );
  const available = cart.filter((w) => w.availability === "Available");
  const priced = available.filter(
    (w) => w.price !== null && w.pricing !== "Quote",
  );
  const requests = available.filter((w) => !priced.includes(w));
  const asking = !!quote;
  const items = direct
    ? available.filter((w) => w.pricing !== "Price")
    : asking
      ? requests
      : priced;
  const subtotal = money(priced.reduce((a, w) => a + (w.price ?? 0), 0));
  const delivery = mode !== "Collection",
    outside = mode === "Outside Bushbuckridge";
  const fee = outside ? "Fee to confirm" : "Free";
  const action = asking ? "Request quote" : "Place order";
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !items.length) return;
    const data = new FormData(e.currentTarget);
    const field = (key: string) => String(data.get(key) || "").trim();
    const name = field("name"),
      phone = field("phone").replace(/[ ()-]/g, ""),
      email = field("email");
    if (!name || !/^\+?\d{7,15}$/.test(phone))
      return setError("Enter your name and a valid phone number.");
    if (delivery && !field("address"))
      return setError("Enter your delivery address.");
    const instructions = [
      delivery
        ? mode + " · " + fee + "\n" + field("address")
        : "Collection in Bushbuckridge",
      field("notes"),
    ]
      .filter(Boolean)
      .join("\n");
    const summary = [
      asking ? "Please quote for" : "I’d like to buy",
      ...items.map((w) => w.title + " #" + w.id + " · " + money(w.price)),
      asking ? "" : "Artwork subtotal " + subtotal,
      delivery
        ? "Delivery · " + mode + " · " + fee
        : "Collection in Bushbuckridge",
    ]
      .filter(Boolean)
      .join("\n");
    if (
      (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "chat"
    ) {
      window.open(
        socials.whatsapp +
          "?text=" +
          encodeURIComponent(
            [summary, name, phone, email, instructions]
              .filter(Boolean)
              .join("\n"),
          ),
        "_blank",
        "noopener,noreferrer",
      );
      setError(
        "Send the message in WhatsApp to complete your request. Nothing has been saved here.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const id = crypto.randomUUID();
      await submit(
        {
          kind: "orders",
          name,
          phone,
          email,
          summary,
          delivery: delivery ? "Delivery" : "Collection",
          instructions,
          items,
          intent: asking ? "Quote" : "Order",
        },
        id,
      );
      setReceipt((asking ? "Quote requested" : "Order received") + " · " + id);
      if (!direct)
        saveCart(readCart().filter((id) => !items.some((w) => w.id === id)));
    } catch {
      setError(
        "We couldn’t confirm your request. Check availability or contact Percy on WhatsApp. No payment was taken.",
      );
    } finally {
      setBusy(false);
    }
  }
  const [waited, finish] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => finish(true), 1800);
    return () => clearTimeout(timer);
  }, []);
  if (!ready && !waited)
    return (
      <div className={s.page}>
        <div className="shell" role="status">
          Checking artwork prices…
        </div>
      </div>
    );
  const rows = checkout ? items : cart;
  return (
    <div className={s.page}>
      <div className="shell">
        <Link href={checkout && !direct ? "/shop/order/" : "/gallery/"}>
          ← {checkout && !direct ? "Edit cart" : "Gallery"}
        </Link>
        <h1>
          {receipt
            ? "Thank you"
            : checkout
              ? asking
                ? "Request a quote"
                : "Checkout"
              : "Your cart"}
        </h1>
        {receipt ? (
          <section role="status">
            <strong>{receipt}</strong>
            <p>
              Percy will confirm availability and the final amount before
              payment. No payment has been taken.
            </p>
            <Link href="/gallery/">Continue exploring</Link>
          </section>
        ) : !rows.length ? (
          <section>
            <p>
              {checkout
                ? "No matching artworks for this checkout. Review your cart or choose another work."
                : "Your cart is empty."}
            </p>
            <Link
              className={s.cta}
              href={checkout ? "/shop/order/" : "/gallery/"}
            >
              {checkout ? "View cart" : "Explore gallery"}
            </Link>
          </section>
        ) : (
          <form className={s.grid} onSubmit={send}>
            <section>
              <h2>{checkout ? "Order review" : "Selected works"}</h2>
              {rows.map((w) => (
                <div className={s.row} key={w.id}>
                  <img src={w.image} alt="" />
                  <div>
                    <strong>{w.title}</strong>
                    <p>
                      {w.availability === "Available"
                        ? money(w.price)
                        : w.availability}
                    </p>
                  </div>
                  {!checkout && (
                    <button
                      type="button"
                      aria-label={"Remove " + w.title}
                      onClick={() => saveCart(ids.filter((id) => id !== w.id))}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {checkout && (
                <fieldset disabled={busy}>
                  <legend>Your details</legend>
                  <label>
                    Full name
                    <input
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={80}
                    />
                  </label>
                  <label>
                    Phone number
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      maxLength={24}
                    />
                  </label>
                  <label>
                    Email (optional)
                    <input
                      type="email"
                      autoComplete="email"
                      name="email"
                      maxLength={150}
                    />
                  </label>
                  <h2>Collection or delivery</h2>
                  {[
                    "Collection",
                    "Within Bushbuckridge",
                    "Outside Bushbuckridge",
                  ].map((v) => (
                    <label key={v} className={s.choice}>
                      <input
                        type="radio"
                        name="mode"
                        checked={mode === v}
                        onChange={() => setMode(v)}
                      />
                      {v === "Collection"
                        ? "Collect in Bushbuckridge"
                        : "Delivery · " + v}
                    </label>
                  ))}
                  {delivery && (
                    <label>
                      Street address, town and postal code
                      <textarea
                        name="address"
                        required
                        maxLength={200}
                        autoComplete="street-address"
                      />
                    </label>
                  )}
                  <label>
                    Notes (optional)
                    <textarea name="notes" maxLength={140} />
                  </label>
                </fieldset>
              )}
            </section>
            <aside>
              <h2>{asking ? "Quote summary" : "Cart summary"}</h2>
              {!asking && !!priced.length && (
                <p>
                  Artwork subtotal <b>{subtotal}</b>
                </p>
              )}
              {!checkout && !!requests.length && (
                <p>
                  Price on request <b>{requests.length}</b>
                </p>
              )}
              {checkout && (
                <p>
                  {delivery ? "Delivery" : "Collection"} <b>{fee}</b>
                </p>
              )}
              {checkout && !asking && (
                <h2>
                  Total <b>{outside ? "Pending" : subtotal}</b>
                </h2>
              )}
              <p>
                Collection in Bushbuckridge is free. Delivery outside
                Bushbuckridge may incur a fee. Percy will confirm the final
                amount before payment.
                {process.env.NEXT_PUBLIC_YOCO_ENABLED === "true"
                  ? " Percy will send a Yoco payment link once confirmed."
                  : " Online payment is not available yet."}
              </p>
              {checkout ? (
                <>
                  <p>
                    Submitting this {asking ? "request" : "order"} won’t charge
                    you.
                  </p>
                  {ready && (
                    <button disabled={busy} className={s.cta}>
                      {busy ? "Sending…" : action}
                    </button>
                  )}
                  {!ready && (
                    <p>
                      Live pricing is unavailable. Send your request directly to
                      Percy.
                    </p>
                  )}
                  <button
                    disabled={busy}
                    value="chat"
                    className={ready ? s.secondary : s.cta}
                  >
                    Continue on WhatsApp
                  </button>
                  <p>
                    WhatsApp opens a draft with your details for you to review
                    and send.
                  </p>
                  <p role="status">{error}</p>
                </>
              ) : (
                <>
                  {!!priced.length && (
                    <Link className={s.cta} href="/shop/checkout/">
                      Checkout · {subtotal}
                    </Link>
                  )}
                  {!!requests.length && (
                    <Link
                      className={priced.length ? s.secondary : s.cta}
                      href="/shop/checkout/?quote=cart"
                    >
                      {priced.length
                        ? "Request quotes separately"
                        : "Checkout · Request a quote"}
                    </Link>
                  )}
                  {available.length < cart.length && (
                    <p>Unavailable works are excluded from checkout.</p>
                  )}
                </>
              )}
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
