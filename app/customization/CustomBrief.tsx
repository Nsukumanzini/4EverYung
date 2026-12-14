"use client";
import {SubmitRequest} from "@/components/SubmitRequest";
import { useState } from "react";
import { services, socials } from "@/lib/portfolio";
import { PrintRack } from "@/components/PrintRack";
import { Paperclip, X, ArrowUpRight } from "lucide-react";
import s from "@/components/Atelier.module.css";
import { draft } from "./draft";

export function CustomBrief() {
  const [index, setIndex] = useState(0),
    [name, setName] = useState(""),
    [idea, setIdea] = useState("");
  const [files, setFiles] = useState<File[]>([]),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const option = services[index];
  const message = [
    "Hi Percy," + (name.trim() ? " I’m " + name.trim() + "." : ""),
    "I’d like a quote for " + option.name.toLowerCase() + ".",
    idea.trim(),
    "Could you confirm the price and timing?",
  ]
    .filter(Boolean)
    .join("\n");
  async function download() {
    setBusy(true);
    try {
      const blob = await draft(socials.email.slice(7), message, files);
      const a = document.createElement("a");
      a.download = "4EverYung-request.eml";
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      setNotice(
        "Open the .eml draft in a compatible email app, review it and send it to Percy. Nothing has been sent yet.",
      );
    } catch {
      setNotice(
        "Could not create the draft. Try smaller files or attach them manually in WhatsApp.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    try {
      await navigator.share({
        files,
        text: message,
        title: "Custom artwork enquiry",
      });
      setNotice(
        "Check that your chosen app included both the files and the brief.",
      );
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        setNotice("Sharing failed. Try the email draft instead.");
    }
  }
  return (
    <section id="services" className={s.room}>
      <div className={s.layout}>
        <div className={s.copy}>
          <p className={s.tag}>4Ever Yung　 /　 Customization</p>
          <h1>
            Make it yours<span>.</span>
          </h1>
          <div className={s.fields} onChange={() => setNotice("")}>
            <label>
              Your name
              <input
                value={name}
                autoComplete="name"
                maxLength={80}
                onChange={(e) => setName(e.target.value)}
                placeholder="First name"
              />
            </label>
            <label>
              Custom piece
              <select
                value={index}
                onChange={(e) => setIndex(Number(e.target.value))}
              >
                {services.map((item, i) => (
                  <option value={i} key={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.full}>
              Your idea
              <textarea
                rows={3}
                value={idea}
                maxLength={700}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Colours, dimensions, style or deadline…"
              />
            </label>
          </div>
          <p className={s.hint}>{option.detail}</p>
          <label className={s.picker}>
            <Paperclip size={17} />
            Add reference files <small>Optional</small>
            <input
              type="file"
              multiple
              onChange={(e) => {
                const added = Array.from(e.target.files ?? []);
                setFiles((prev) => prev.concat(added));
                e.target.value = "";
                setNotice("");
              }}
            />
          </label>
          {files.map((file, i) => (
            <div className={s.file} key={i}>
              <span>{file.name}</span>
              <button
                aria-label={"Remove " + file.name}
                onClick={() => {
                  setFiles(files.filter((_, n) => i !== n));
                  setNotice("");
                }}
              >
                <X size={17} />
              </button>
            </div>
          ))}
          <SubmitRequest kind="customizations" summary={message} fileCount={files.length}/>
          <div className={s.actions}>
            {files.length > 0 && (
              <button className={s.cta} disabled={busy} onClick={download}>
                {busy ? "Preparing…" : "Download email draft with files"}
              </button>
            )}
            {files.length > 0 && navigator.canShare?.({ files }) && (
              <button className={s.alt} onClick={share}>
                Share with files
              </button>
            )}
            <a
              className={files.length ? s.alt : s.cta}
              href={socials.whatsapp + "?text=" + encodeURIComponent(message)}
              target="_blank"
              rel="noreferrer"
            >
              Continue on WhatsApp <ArrowUpRight size={18} />
            </a>
          </div>
          <p className={s.hint} role="status">
            {notice ||
              (files.length
                ? "Files stay on this device until you send them. WhatsApp opens with text only. Attach files there or use the email draft. Email size limits apply."
                : "Review and send your request in WhatsApp. Percy will confirm pricing and timing.")}
          </p>
        </div>
        <PrintRack selected={index} />
      </div>
    </section>
  );
}
