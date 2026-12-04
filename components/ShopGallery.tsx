"use client";

import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Plus, X } from "lucide-react";
import { useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { catalogue, orderUrl, type Listing } from "@/lib/shop";
import styles from "./ShopGallery.module.css";

const bagKey = "4ey-order-bag-v1";
const bagEvent = "4ey-order-change";
let memory = "[]";
function getBag() { try { return window.localStorage.getItem(bagKey) ?? memory; } catch { return memory; } }
function subscribe(fn: () => void) {
  window.addEventListener("storage",fn);
  window.addEventListener(bagEvent,fn);
  return () => { window.removeEventListener("storage",fn); window.removeEventListener(bagEvent,fn); };
}
function updateBag(ids:string[]) {
  memory = JSON.stringify(ids);
  try { window.localStorage.setItem(bagKey,memory); } catch {}
  window.dispatchEvent(new Event(bagEvent));
}
function decode(raw:string):string[] {
  try { const value:unknown = JSON.parse(raw); return Array.isArray(value) ? catalogue.filter(p => value.includes(p.id)).map(p => p.id) : []; }
  catch { return []; }
}
const panels = [
  ["#c2b0dd",2],["#d6be94",0],["#add0cb",0],["#deafd0",0],
  ["#b8c795",0],["#d9aa93",1],["#e7b8bd",0],
] as const;
function tilt(e:PointerEvent<HTMLButtonElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5;
  const y = (e.clientY - r.top) / r.height - .5;
  e.currentTarget.style.setProperty("--ry",`${x * 18}deg`);
  e.currentTarget.style.setProperty("--rx",`${y * -13}deg`);
  e.currentTarget.style.setProperty("--lx",`${50 + x * 60}%`);
  e.currentTarget.style.setProperty("--ly",`${43 + y * 40}%`);
}
function reset(e:PointerEvent<HTMLButtonElement>) {
  for (const prop of ["--rx","--ry","--lx","--ly"]) e.currentTarget.style.removeProperty(prop);
}
export function ShopGallery() {
  const bag = decode(useSyncExternalStore(subscribe,getBag,()=>"[]"));
  const [selection,setSelection] = useState<{ item:Listing; index:number; theme:string } | null>(null);
  const [notice,setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement|null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moveToBag = useRef(false);
  const already = selection && bag.includes(selection.item.id);

  function step(delta:number) {
    setSelection(s => s ? {...s,index:(s.index + delta + s.item.photos.length) % s.item.photos.length} : null);
  }
  function add(item:Listing) {
    const ids = decode(getBag());
    if (!ids.includes(item.id)) updateBag([...ids,item.id]);
    setNotice(`${item.title} added to your request.`);
  }
  function remove(item:Listing) {
    updateBag(decode(getBag()).filter(id=>id!==item.id));
    setNotice(`${item.title} removed from your request.`);
  }

  return <>
    <div className={styles.grid} aria-label="Available to request">
      {catalogue.map((item,i) => {
        const [theme,index] = panels[i];
        const photo = item.photos[index];
        return <article className={styles.card} key={item.id} id={item.id}>
          <h2><button type="button" className={styles.cardButton} style={{"--tile":theme} as CSSProperties}
            onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}
            onClick={e=>{ trigger.current = e.currentTarget; setSelection({item,index,theme}); dialog.current?.showModal(); }}>
            <span className={styles.backdrop}>
              <span className={styles.number} aria-hidden="true">0{i + 1}</span>
              <span className={styles.art}><Image src={photo.src} alt="" fill sizes="(max-width: 540px) 83vw, (max-width: 800px) 44vw, 520px" loading={i < 3 ? "eager" : "lazy"}/></span>
            </span>
            <span className={styles.label}><span><span className="tag">{item.category}</span><strong>{item.title}</strong></span>
              <span className={styles.open} aria-hidden="true"><ArrowUpRight size={18}/></span>
            </span>
          </button></h2>
        </article>;
      })}
    </div>
    <section className={styles.request} id="order" aria-labelledby="bag-title">
      <div><p className="tag">Your selections · {bag.length}</p><h2 ref={heading} id="bag-title" tabIndex={-1}>Order request</h2></div>
      <div className={styles.requestBody}>{bag.length > 0 ? <>
        <ul>{catalogue.filter(p => bag.includes(p.id)).map(item => <li key={item.id}><span>{item.title}</span><button type="button" aria-label={`Remove ${item.title}`} onClick={()=>remove(item)}>Remove</button></li>)}</ul>
        <a className={styles.primary} href={orderUrl(bag)} target="_blank" rel="noreferrer">Request a quote on WhatsApp <ArrowUpRight size={17} aria-hidden="true"/></a>
        <p>Percy confirms availability, price and delivery before payment.</p>
      </> : <p>Choose an artwork above to start an order request.</p>}</div>
      <p className="sr-only" role="status">{notice}</p>
    </section>
    <dialog ref={dialog} className={styles.detail} aria-labelledby="shop-detail-title"
      onClose={() => {
        setSelection(null);
        if (moveToBag.current) {
          moveToBag.current = false;
          const target = heading.current;
          target?.focus({preventScroll:true});
          document.getElementById("order")?.scrollIntoView({block:"start"});
        } else trigger.current?.focus();
      }}
      onKeyDown={e=>{ if (e.key==="ArrowLeft" || e.key==="ArrowRight") { e.preventDefault(); step(e.key==="ArrowLeft" ? -1 : 1); } }}>
      <div className={styles.detailBar}><p className="tag">Artwork details</p><button type="button" onClick={()=>dialog.current?.close()}>Close <X size={15} aria-hidden="true"/></button></div>
      {selection && <div className={styles.detailLayout}>
        <div>
          <div className={styles.detailImage} style={{"--tile":selection.theme} as CSSProperties}><Image src={selection.item.photos[selection.index].src} alt={selection.item.photos[selection.index].alt} fill sizes="(max-width: 670px) 88vw, 500px"/></div>
          {selection.item.photos.length > 1 && <div className={styles.views}>
            <button type="button" aria-label="Previous image" onClick={()=>step(-1)}><ArrowLeft aria-hidden="true" size={17}/></button><span aria-live="polite">{selection.index + 1} / {selection.item.photos.length}</span><button type="button" aria-label="Next image" onClick={()=>step(1)}><ArrowRight aria-hidden="true" size={17}/></button>
          </div>}
        </div>
        <div className={styles.copy}>
          <p className="tag">{selection.item.category}</p><h2 id="shop-detail-title">{selection.item.title}</h2>
          <p>{selection.item.detail}</p><p className={styles.price}>Price on request</p>
          {already ? <button className={styles.primary} type="button" onClick={()=>{ moveToBag.current = true; dialog.current?.close(); }}>View order request <ArrowDown size={17} aria-hidden="true"/></button>
            : <button className={styles.primary} type="button" onClick={()=>add(selection.item)}>Add to order request <Plus size={17} aria-hidden="true"/></button>}
          <p className="sr-only" role="status">{already ? "Added to your order request." : ""}</p>
        </div>
      </div>}
    </dialog>
  </>;
}
