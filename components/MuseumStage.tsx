"use client";
import Image from "next/image";
import {useRef,useState,type CSSProperties} from "react";
import {catalogue} from "@/lib/shop";
const rooms = [catalogue[0],catalogue[1],catalogue[2],catalogue[4],catalogue[5]];
export function MuseumStage() {
  const [frame,setFrame]=useState(0);
  const [drag,setDrag]=useState(0);
  const [dragging,setDragging]=useState(false);
  const [tilt,setTilt]=useState({x:0,y:0});
  const start=useRef<number|null>(null);
  const wrap=(i:number)=>((i%rooms.length)+rooms.length)%rooms.length;
  const current=rooms[frame];
  return <section className="museum" aria-label="Interactive 3D preview">
    <div className="museum-bar"><span>THE 4EY EXHIBITION</span><span>01 / SHOWROOM</span></div>
    <div className={`museum-window${dragging?" is-dragging":""}`} tabIndex={0}
      role="region" aria-label="Artwork carousel. Use left and right arrow keys to rotate"
      onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();setFrame(f=>wrap(f+(e.key==="ArrowLeft"?-1:1)));}}}
      onPointerDown={e=>{ if(!e.isPrimary||e.button!==0)return; start.current=e.clientX; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e=>{if(start.current!==null){setDrag(Math.max(-32,Math.min(32,(start.current-e.clientX)*.22)));return;} const b=e.currentTarget.getBoundingClientRect();setTilt({x:((e.clientY-b.top)/b.height-.5)*-6,y:((e.clientX-b.left)/b.width-.5)*8});}}
      onPointerUp={e=>{ const x=start.current; if(x!==null&&Math.abs(e.clientX-x)>28)setFrame(f=>wrap(f+(e.clientX<x?1:-1)));start.current=null;setDragging(false);setDrag(0); }}
      onPointerCancel={()=>{start.current=null;setDragging(false);setDrag(0);}}
      onPointerLeave={()=>setTilt({x:0,y:0})}
      style={{"--tilt-x":`${tilt.x}deg`,"--tilt-y":`${tilt.y}deg`,"--swipe":`${drag}deg`} as CSSProperties}>
      <div className="museum-floor" aria-hidden="true"/>
      <div className="museum-halo" aria-hidden="true"/>
      <div className="museum-frames">
        {rooms.map((item,i)=>{const relative=wrap(i-frame+2)-2;return <div key={item.id} className={`museum-frame offset-${relative+2}`} aria-hidden={relative!==0}><Image src={item.photos[0].src} alt={relative===0?item.photos[0].alt:""} fill preload={i===0} draggable={false} sizes="(max-width: 730px) 75vw, 38vw"/></div>;})}
      </div>
      <span className="museum-gesture" aria-hidden="true">DRAG TO ROTATE</span>
    </div>
    <div className="museum-controls"><button type="button" aria-label="Previous artwork" onClick={()=>setFrame(f=>wrap(f-1))}>‹</button>
      <a href={`/shop/#${current.id}`} aria-live="polite"><span>{current.category} · {frame+1}/{rooms.length}</span><strong>{current.title}</strong></a>
      <button type="button" aria-label="Next artwork" onClick={()=>setFrame(f=>wrap(f+1))}>›</button></div>
  </section>;
}
