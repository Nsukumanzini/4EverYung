"use client";

import { useState } from "react";
import { services, socials } from "@/lib/portfolio";
import styles from "./customization.module.css";

export function CustomBrief() {
  const [index, setIndex] = useState(0);
  const [notes, setNotes] = useState("");
  const option = services[index];
  const message = [
    "Hi Percy, I’d like to ask about a custom piece from 4Ever Yung.",
    `Type: ${option.name}`,
    ...(notes.trim() ? [`My idea: ${notes.trim()}`] : []),
    "Could you let me know the options, price and lead time?",
  ].join("\n");
  return <div className={styles.form}>
    <label htmlFor="custom-type">What would you like customized?</label>
    <select id="custom-type" value={index} onChange={event => setIndex(Number(event.target.value))} aria-describedby="custom-advice">
      {services.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}
    </select>
    <p id="custom-advice" aria-live="polite">{option.detail}</p>
    <label htmlFor="custom-notes">A little about your idea <span>(optional)</span></label>
    <textarea id="custom-notes" rows={4} maxLength={700} value={notes} placeholder="Colours, size, style or the date you need it…" onChange={event => setNotes(event.target.value)}/>
    <a className={styles.button} href={`${socials.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Continue on WhatsApp</a>
    <p>Review and send the message in WhatsApp. You can attach reference photos there.</p>
  </div>;
}
