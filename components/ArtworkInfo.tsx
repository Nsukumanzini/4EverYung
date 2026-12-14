"use client";
import { useEffect } from "react";
import { money } from "@/lib/catalog";
export function ArtworkInfo() {
  useEffect(() => {
    let live = true;
    const receive = async (e: MessageEvent) => {
      if (
        e.origin !== location.origin ||
        e.source !== document.querySelector("iframe")?.contentWindow ||
        !/^\d{4}$/.test(e.data?.artwork || "")
      )
        return;
      try {
        const [{ db }, { doc, getDoc }] = await Promise.all([
          import("@/lib/firebase"),
          import("firebase/firestore"),
        ]);
        const item = (await getDoc(doc(db, "artworks", e.data.artwork))).data();
        if (live && item)
          e.source?.postMessage(
            {
              catalogId: e.data.artwork,
              price: money(item.price),
              state: item.availability,
            },
            { targetOrigin: location.origin },
          );
      } catch {}
    };
    window.addEventListener("message", receive);
    return () => {
      live = false;
      window.removeEventListener("message", receive);
    };
  }, []);
  return null;
}
