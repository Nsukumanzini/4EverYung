"use client";
import { useState, useRef } from "react";
import { submit, type Brief } from "@/lib/enquiries";
import type { Piece } from "@/lib/catalog";
import s from "./Atelier.module.css";
export function SubmitRequest({
  kind,
  summary,
  brief,
  items,
  intent,
}: {
  kind: "orders" | "customizations";
  summary: string;
  brief?: Brief;
  items?: Piece[];
  intent?: "Quote" | "Order";
}) {
  const [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [saved, confirm] = useState(""),
    [name, setName] = useState(""),
    [phone, setPhone] = useState(""),
    [email, setEmail] = useState(""),
    [delivery, setDelivery] = useState("To arrange"),
    [instructions, setNotes] = useState("");
  const pending = useRef(false);
  const key = JSON.stringify([
    summary,
    phone,
    name,
    email,
    delivery,
    instructions,
    brief?.files.map((f) => [f.name, f.size, f.lastModified]),
  ]);
  const request = useRef({ key: "", id: "" });
  const sent = saved === key;
  return (
    <form
      className={s.submission}
      onSubmit={async (e) => {
        e.preventDefault();
        if (pending.current || sent) return;
        fail("");
        const number = phone.replace(/[\s()-]/g, "");
        if (!/^\+?[0-9]{7,15}$/.test(number))
          return fail("Enter a valid phone number including the area code.");
        if (!(brief?.name ?? name).trim())
          return fail("Please enter your name.");
        if (
          brief &&
          !brief.idea.trim() &&
          !brief.artworkId &&
          !brief.files.length
        )
          return fail("Tell Percy your idea or attach a reference.");
        pending.current = true;
        setBusy(true);
        if (request.current.key !== key)
          request.current = { key, id: crypto.randomUUID() };
        const timer = setTimeout(
          () =>
            fail(
              "Still waiting for confirmation. Keep this page open and check your connection.",
            ),
          12000,
        );
        try {
          await submit(
            {
              kind,
              summary,
              name: brief?.name ?? name,
              phone: number,
              email,
              delivery,
              instructions,
              brief,
              items,
              intent,
            },
            request.current.id,
          );
          confirm(key);
          fail("");
        } catch (err) {
          fail(
            err instanceof Error && !("code" in err)
              ? err.message
              : "We couldn’t confirm your request. Check your connection or contact Percy on WhatsApp.",
          );
        } finally {
          clearTimeout(timer);
          pending.current = false;
          setBusy(false);
        }
      }}
    >
      <h2>{brief ? "Contact details" : "Order details"}</h2>
      {!brief && (
        <label>
          Full name
          <input
            required
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      )}
      <label>
        Phone number
        <input
          required
          type="tel"
          autoComplete="tel"
          placeholder="+27 71 234 5678"
          maxLength={24}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </label>
      <label>
        Email (optional)
        <input
          type="email"
          autoComplete="email"
          maxLength={150}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        Delivery preference
        <select value={delivery} onChange={(e) => setDelivery(e.target.value)}>
          <option>To arrange</option>
          <option>Collection</option>
          <option>Delivery</option>
        </select>
      </label>
      <label>
        Town or delivery notes (optional)
        <input
          maxLength={400}
          value={instructions}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      <p>
        Percy will contact you to confirm the price and arrangements. No payment
        is taken here.
      </p>
      <button className={s.cta} disabled={sent || busy}>
        {busy
          ? "Sending…"
          : sent
            ? "Received ✓"
            : brief
              ? "Send custom request"
              : intent === "Quote"
                ? "Request a quote"
                : "Submit order"}
      </button>
      <div role="status">
        {sent
          ? "Saved · Reference " + request.current.id.slice(0, 8).toUpperCase()
          : error}
      </div>
    </form>
  );
}
