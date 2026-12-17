"use client";
import { useState, useEffect } from "react";
import { money } from "@/lib/catalog";
import s from "../Bag.module.css";
export default function Payment() {
  const [info, set] = useState<{ url: string; amount: number }>();
  const [message, say] = useState("Checking your payment link…");
  useEffect(() => {
    if (new URLSearchParams(location.search).has("result"))
      return say(
        "Percy will confirm payment once Yoco verifies it. Please don’t pay again.",
      );
    if (process.env.NEXT_PUBLIC_YOCO_ENABLED !== "true")
      return say("Online payments are not active yet.");
    void Promise.all([import("@/lib/firebase"), import("firebase/functions")])
      .then(async ([{ auth }, { getFunctions, httpsCallable }]) => {
        const call = httpsCallable<
          { token: string },
          { url: string; amount: number }
        >(getFunctions(auth.app), "openInvoice");
        set((await call({ token: location.hash.slice(1) })).data);
      })
      .catch(() =>
        say(
          "This link is unavailable or already paid. Contact Percy before trying again.",
        ),
      );
  }, []);
  return (
    <div className={s.page}>
      <div className="shell">
        <section>
          <h1>Payment</h1>
          {info ? (
            <a referrerPolicy="origin" className={s.cta} href={info.url}>
              Pay {money(info.amount)} with Yoco
            </a>
          ) : (
            <p>{message}</p>
          )}
          <a href="/contact/">Contact Percy</a>
        </section>
      </div>
    </div>
  );
}
