"use client";
import { useState, useEffect } from "react";
import { useArt } from "@/lib/useArt";
import { money, states } from "@/lib/catalog";
import { readCart, saveCart } from "@/lib/dock";
import "./art.css";
export default function Artworks() {
  const { items } = useArt();
  const [cart, bag] = useState<string[]>([]),
    [filter, change] = useState("All");
  useEffect(() => {
    const refresh = () => bag(readCart());
    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const matches = items.filter(
    (x) => filter === "All" || filter === x.availability,
  );
  return (
    <div className="art-list">
      <header>
        <h1>Artwork catalogue</h1>
        <select
          aria-label="Availability"
          value={filter}
          onChange={(e) => change(e.target.value)}
        >
          <option value="All">All works</option>
          {states.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </header>
      <section>
        {matches.map((x) => (
          <article key={x.id}>
            <img loading="lazy" src={x.image} alt={x.title} />
            <small>
              {x.medium} · {x.availability}
            </small>
            <h2>{x.title}</h2>
            <p>{x.note}</p>
            <footer>
              <strong>{money(x.price)}</strong>
              {x.availability === "Available" &&
                (cart.includes(x.id) ? (
                  <a href="/shop/order/">View cart ↗</a>
                ) : (
                  <button
                    onClick={() => {
                      const ids = Array.from(new Set([...readCart(), x.id]));
                      saveCart(ids);
                      bag(ids);
                    }}
                  >
                    Add to cart
                  </button>
                ))}
              {x.availability === "Available" && x.pricing !== "Price" && (
                <a href={"/shop/order/?quote=" + x.id}>Quote</a>
              )}
              <a href={"/customization/?similar=" + x.id}>Customise similar</a>
            </footer>
          </article>
        ))}
        {!matches.length && <p>No artwork matches this filter.</p>}
      </section>
    </div>
  );
}
