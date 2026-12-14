"use client";
import { useState,useEffect } from "react";
import { enabled, submit } from "@/lib/enquiries";
import s from "./Atelier.module.css";
export function SubmitRequest({
  kind,
  summary,
  fileCount = 0,
}: {
  kind: "orders" | "customizations";
  summary: string;
  fileCount?: number;
}) {
  const [contact, setContact] = useState(""),
    [state, setState] = useState(""),
    [sent, setSent] = useState("");
  const [ready,check]=useState(false)
  useEffect(()=>{
    if(enabled)Promise.all([import("@/lib/firebase"),import("firebase/firestore")]).then(([{db},{getDocFromServer,doc}])=>getDocFromServer(doc(db,"artworks","catalogue-check"))).then(()=>check(true)).catch(()=>check(false))
  },[])
  if (!ready) return null;
  const key = JSON.stringify([summary, contact, fileCount]);
  return (
    <form
      className={s.submission}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!contact.trim() || state === "Sending…") return;
        setState("Sending…");
        try {
          await submit(kind, summary, contact, fileCount);
          setSent(key);
          setState("");
        } catch {
          setState(
            "Unable to confirm receipt. Please contact Percy on WhatsApp.",
          );
        }
      }}
    >
      <label>
        Reply email or phone
        <input
          required
          maxLength={150}
          minLength={5}
          value={contact}
          onChange={(e) => setContact(e.target.value)}
        />
      </label>
      <p>
        Percy will receive your contact details and request. Send any reference
        files separately.
      </p>
      <button className={s.cta} disabled={state === "Sending…" || sent === key}>
        {sent === key ? "Request received" : "Submit request"}
      </button>
      <span role="status">{state}</span>
    </form>
  );
}
