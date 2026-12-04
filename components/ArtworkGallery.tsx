"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { collections, type ArtworkGroup } from "@/lib/portfolio";

const filters = ["All", "Paintings", "Custom Shoes", "Murals"] as const;
export function ArtworkGallery() {
  const [filter,setFilter] = useState<typeof filters[number]>("All");
  const [selection,setSelection] = useState<{group: ArtworkGroup;index:number}|null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement|null>(null);
  const visible = collections.filter(g=>filter==="All" || filter===g.category);
  const active = selection?.group.photos[selection.index];
  function step(offset:number) {
    setSelection(s=>s ? {group:s.group,index:(s.index+offset+s.group.photos.length)%s.group.photos.length}:null);
  }
  return <>
    <div className="filters" aria-label="Filter artwork">{filters.map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <p className="sr-only" aria-live="polite">{visible.length} collections</p>
    <div className="cards artwork-cards">{visible.map(g=><article className="work-card" key={g.title}>
      <button type="button" className="artwork-open" aria-label={`Open ${g.title}, ${g.photos.length} images`} onClick={e=>{
        trigger.current=e.currentTarget;
        setSelection({group:g,index:0});
        dialog.current?.showModal();
      }}><span className="artwork-cover"><Image src={g.photos[0].src} alt={g.photos[0].alt} fill sizes="(max-width: 475px) 90vw, (max-width: 730px) 45vw, 32vw"/><span className="artwork-count">{g.photos.length} {g.photos.length===1?"image":"images"} ↗</span></span>
      <span className="tag">{g.category}</span><span className="artwork-title">{g.title}</span></button>
    </article>)}</div>
    <dialog ref={dialog} className="artwork-dialog" aria-labelledby="view-title"
      onClose={()=>{setSelection(null);trigger.current?.focus();}}
      onKeyDown={e=>{if(e.key==="ArrowLeft"){e.preventDefault();step(-1);}if(e.key==="ArrowRight"){e.preventDefault();step(1);}}}>
      <div className="dialog-bar"><h2 id="view-title">{selection?.group.title??"Artwork"}</h2><button type="button" onClick={()=>dialog.current?.close()}>Close</button></div>
      {active&&<div className="dialog-image"><Image src={active.src} alt={active.alt} fill sizes="(max-width: 700px) 94vw, 760px" unoptimized/></div>}
      {selection&&<div className="dialog-bar dialog-controls"><button type="button" onClick={()=>step(-1)} disabled={selection.group.photos.length===1}>Previous</button><span aria-live="polite">{selection.index+1} / {selection.group.photos.length}</span><button type="button" onClick={()=>step(1)} disabled={selection.group.photos.length===1}>Next</button></div>}
    </dialog>
  </>;
}
