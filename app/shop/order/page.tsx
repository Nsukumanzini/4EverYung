"use client";
import { useEffect, useState } from "react";
import {useArt} from "@/lib/useArt";
import {money} from "@/lib/catalog";
import Link from "next/link";
import { works } from "@/museum/src/collection";
import { socials } from "@/lib/portfolio";
import { readCart, saveCart } from "@/lib/dock";
import { SubmitRequest } from "@/components/SubmitRequest";
import styles from "@/components/ShopGallery.module.css";
export default function Order() {
  const {items:catalogue,ready}=useArt();
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const refresh = () => setIds(readCart());
    const url = new URL(location.href),
      add = url.searchParams.get("add");
    const stored = readCart();
    if (add) {
      stored.push(add);
      history.replaceState(null, "", "/shop/order/#order");
    }
    const next = [
      ...new Set(
        stored
          .map((id) => works.find((w) => w.id === id || w.slug === id)?.id ?? id)
          .filter((id): id is string => !!id),
      ),
    ];
    saveCart(next);
    refresh();
    const events = ["cart-change", "storage", "pageshow"];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => events.forEach((e) => window.removeEventListener(e, refresh));
  }, []);
  const items = catalogue.filter((w) => ids.includes(w.id));
  const orderable=items.filter(x=>x.availability==="Available");
  const summary = [
    "Hi Percy, could you confirm availability, price and delivery for these works?",
    ...orderable.map((w) => w.title + " · #" + w.id + " · "+money(w.price)),
  ].join("\n");
  return (
    <div className={styles.shop}>
      <div className="shell">
        <section id="order" className={styles.request}>
          <div>
            <h1>Your cart</h1>
            <Link href="/gallery/">Return to the gallery</Link>
          </div>
          <div>
            {items.map((w) => (
              <div key={w.id} className={styles.cartRow}>
                <img
                  width="66"
                  height="72"
                  alt=""
                  src={w.image}
                />
                <span>
                  {w.title} · #{w.id}<br/>{money(w.price)} · {w.availability}
                </span>
                <button
                  onClick={() => saveCart(ids.filter((id) => id !== w.id))}
                >
                  Remove
                </button>
              </div>
            ))}
            {ids.length>items.length&&<p>{ready?"Some artworks are no longer listed.":"Checking the catalogue…"}</p>}
            {orderable.length ? (
              <>
                <SubmitRequest kind="orders" summary={summary} />
                <a
                  className={styles.primary}
                  href={
                    socials.whatsapp + "?text=" + encodeURIComponent(summary)
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Request a quote on WhatsApp
                </a>
              </>
            ) : (
              <p>Select an available artwork in the gallery to start a request.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
