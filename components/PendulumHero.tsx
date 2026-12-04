"use client";
import Link from "next/link";
import {useEffect,useRef,useState,type PointerEvent} from "react";

const exhibits=[
  {name:"Paintings", id:"botanical-portraits", first:"Botanical", second:"portraits.", image:"6175"},
  {name:"Custom shoes", id:"painted-sneakers", first:"Hand-painted", second:"sneakers.", image:"6181"},
  {name:"Murals", id:"exterior-mural", first:"Art on", second:"the wall.", image:"6187"},
];
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));

export function PendulumHero(){
  const [selected,setSelected]=useState(0);
  const [playing,setPlaying]=useState(true);
  const [reduced,setReduced]=useState(false);
  const scene=useRef<HTMLDivElement>(null);
  const physics=useRef({angle:0,vel:0,phase:0,drag:false,x:0,t:0,moved:false});
  const item=exhibits[selected];
  const active=playing&&!reduced;
  function select(i:number){setSelected((i+exhibits.length)%exhibits.length);}

  useEffect(()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setReduced(media.matches);
    update();media.addEventListener("change",update);
    return ()=>media.removeEventListener("change",update);
  },[]);
  useEffect(()=>{
    const node=scene.current;if(!node)return;
    const m=physics.current;
    let frame=0,previous=0;
    function paint(){
      const theta=m.angle;const sin=Math.sin(theta);
      node?.style.setProperty("--angle",`${theta*180/Math.PI}deg`);
      node?.style.setProperty("--split-a",`${clamp(50+sin*69,0,100)}%`);
      node?.style.setProperty("--split-b",`${clamp(50+sin*96,0,100)}%`);
      node?.style.setProperty("--face-turn",`${-sin*27}deg`);
    }
    if(!active){m.angle=0;m.vel=0;m.drag=false;paint();return;}
    function tick(time:number){
      const dt=previous?Math.min(.033,(time-previous)/1000):0;previous=time;
      if(!m.drag){
        m.phase+=dt*1.45;
        const target=Math.sin(m.phase)*.26;
        m.vel+=((target-m.angle)*6.4-m.vel*1.3)*dt;
        m.angle=clamp(m.angle+m.vel*dt,-.88,.88);
      }
      paint();frame=requestAnimationFrame(tick);
    }
    const visibility=()=>{cancelAnimationFrame(frame);previous=0;if(!document.hidden)frame=requestAnimationFrame(tick);};
    document.addEventListener("visibilitychange",visibility);visibility();
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility);};
  },[active]);

  function handleDown(e:PointerEvent<HTMLButtonElement>){
    if(!active||!e.isPrimary||e.button!==0)return;
    const m=physics.current;m.drag=true;m.moved=false;m.x=e.clientX;m.t=performance.now();m.vel=0;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function handleMove(e:PointerEvent<HTMLButtonElement>){
    const m=physics.current;if(!m.drag||!scene.current)return;
    const r=scene.current.getBoundingClientRect(), now=performance.now();
    const a=clamp(Math.atan2(r.left+r.width*.5-e.clientX,Math.max(64,e.clientY-r.top-36)),-.88,.88);
    if(Math.abs(e.clientX-m.x)>5||m.moved){m.moved=true;m.vel=clamp((a-m.angle)/Math.max(.016,(now-m.t)/1000),-4,4);m.angle=a;m.t=now;}
  }
  function release(cancelled=false){
    const m=physics.current;if(!m.drag)return;
    if(cancelled||performance.now()-m.t>100)m.vel=0;
    m.drag=false;
    if(cancelled)m.moved=false;
  }

  return <section className="pend-hero shell" aria-label="4Ever Yung graphics introduction">
    <div className="pend-scene" ref={scene} data-exhibit={selected}
      style={{"--art":`url('/portfolio/${item.image}.webp')`} as React.CSSProperties}>
      <div className="pend-light" aria-hidden="true"/>
      <div className="pend-reveal" aria-hidden="true"/>
      <div className="pend-top"><span>INTERACTIVE EXHIBITION</span><button type="button" className="pend-pause" aria-pressed={!playing} disabled={reduced} onClick={()=>setPlaying(v=>!v)}>{reduced?"Reduced motion":playing?"Pause motion":"Play motion"}</button></div>
      <h1 className="sr-only">4Ever Yung: Art beyond the frame</h1>
      <div className="pend-words" aria-hidden="true"><span className="pend-first"><span>{item.first}<br/>{item.second}</span></span><span className="pend-second"><span>{item.first}<br/>{item.second}</span></span></div>
      <div className="pend-pivot">
        <div className="pend-hinge" aria-hidden="true"/>
        <div className="pend-arm">
          <span className="pend-cord" aria-hidden="true"/>
          <button type="button" className="pend-tile" aria-label="Interactive 4EY tile. Drag to swing or tap for the next collection"
            onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={()=>release()} onPointerCancel={()=>release(true)}
            onPointerDownCapture={()=>{physics.current.moved=false;}}
            onClick={e=>{const m=physics.current;if(e.detail!==0&&m.moved){m.moved=false;return;}select(selected+1);if(active)m.vel=-2.2;}}
          ><span aria-hidden="true">4<span>EY</span></span></button>
        </div>
      </div>
      <div className="pend-bottom"><span className="pend-hint">{active?"Drag the tile to swing it. Tap to change collections.":"Tap the tile or choose a collection."}</span>
      <div className="pend-tabs" aria-label="Featured collections">{exhibits.map((e,i)=><button key={e.id} type="button" aria-pressed={selected===i} onClick={()=>select(i)}>{e.name}</button>)}</div></div>
    </div>
    <div className="pend-meta"><div><p className="tag">ON DISPLAY</p><p>{item.name === "Paintings" ? "Botanical portraits by Percy Mathebula" : item.name === "Custom shoes" ? "Hand-painted footwear by Percy Mathebula" : "Exterior mural by Percy Mathebula"}</p></div>
      <Link className="button accent" href={`/shop/#${item.id}`}>Shop {item.name.toLowerCase()}</Link>
    </div>
  </section>;
}
