"use client";
import { useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import s from "./Atelier.module.css";

const prints = [
  ["6176", "Floral portrait"],
  ["6180", "Wildlife studies"],
  ["6185", "Portrait design study"],
  ["6181", "Hand-painted shoes"],
  ["6187", "Outdoor mural"],
  ["6173", "Botanical portraits"],
];

export function PrintRack({ selected }: { selected?: number }) {
  const [turn, setTurn] = useState(0);
  const index = selected ?? turn;
  const active = ((index % 6) + 6) % 6;
  return (
    <div className={s.exhibit}>
      <div className={s.space} aria-hidden="true">
        <div className={s.float}>
          <div
            className={s.rack}
            key={index}
            style={{ "--start": -60 * index + "deg" } as CSSProperties}
          >
            {prints.map(([id], i) => (
              <div
                key={id}
                className={s.print}
                style={{ "--angle": i * 60 + "deg" } as CSSProperties}
              >
                <div
                  style={{ backgroundImage: "url(/portfolio/" + id + ".webp)" }}
                />
                <span>4EVER YUNG　 /　 0{i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={s.caption}>
        {selected === undefined && (
          <button aria-label="Previous print" onClick={() => setTurn(turn - 1)}>
            <ArrowLeft size={18} />
          </button>
        )}
        <span aria-live="polite">{prints[active][1]}</span>
        {selected === undefined && (
          <button aria-label="Next print" onClick={() => setTurn(turn + 1)}>
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
