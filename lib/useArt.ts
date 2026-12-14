"use client";
import { useState, useEffect } from "react";
import { mergeArt, originals, type Piece } from "./catalog";
export function useArt() {
  const [items, setItems] = useState(originals);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true,
      stop = () => {};
    Promise.all([import("./firebase"), import("firebase/firestore")])
      .then(([{ db }, { collection, onSnapshot }]) => {
        if (!live) return;
        stop = onSnapshot(
          collection(db, "artworks"),
          (snap) => {
            setItems(
              mergeArt(
                snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Piece),
              ),
            );
            setReady(true);
          },
          () => setReady(false),
        );
      })
      .catch(() => setReady(false));
    return () => {
      live = false;
      stop();
    };
  }, []);
  return { items, ready };
}
