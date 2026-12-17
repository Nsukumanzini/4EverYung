"use client";
import { useEffect } from "react";
import { useArt } from "@/lib/useArt";
import { money } from "@/lib/catalog";
export function ArtworkInfo() {
  const { items } = useArt();
  useEffect(() => {
    const frame = document.querySelector("iframe");
    function send() {
      frame?.contentWindow?.postMessage(
        {
          museumSales: items.map(({ id, price, pricing, availability }) => ({
            id,
            price: money(price),
            pricing,
            availability,
          })),
        },
        location.origin,
      );
    }
    const receive = (e: MessageEvent) => {
      if (
        e.origin === location.origin &&
        e.source === frame?.contentWindow &&
        e.data?.artwork
      )
        send();
    };
    frame?.addEventListener("load", send);
    window.addEventListener("message", receive);
    send();
    return () => {
      window.removeEventListener("message", receive);
      frame?.removeEventListener("load", send);
    };
  }, [items]);
  return null;
}
