"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { collections } from "@/lib/portfolio";
import styles from "./ExhibitionStage.module.css";

const tones = ["#9875ae","#bea171","#8aadb5","#ad7f9e","#82a18b","#bf9279","#c48d9f"];
const covers = [2,0,0,0,0,1,0];
const exhibition = collections.flatMap((group,i) => {
  const order = [covers[i], ...group.photos.map((_,j) => j).filter(j => j !== covers[i])];
  return order.map(j => ({ ...group.photos[j], room: i + 1, title: group.title, category: group.category, tone: tones[i] }));
});

const count = exhibition.length;
const number = (i: number) => String(i).padStart(2, "0");
const clamp = (n:number, min:number, max:number) => Math.max(min, Math.min(max, n));
const dimensions = (d:number) => {
  const angle = clamp(d,-3.5,3.5) * .32;
  return [
    `${Math.sin(angle) * 99}cqw`,
    `${(Math.cos(angle) - 1) * 147}cqw`,
    `${-angle * 54}deg`,
    `${Math.min(48, Math.abs(d) * 6)}px`,
    String(clamp(1.17 - Math.abs(d) * .27, 0, 1)),
  ];
};
const props = ["--x","--z","--turn","--drop","--exposure"];

export function ExhibitionStage() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pieces = useRef<(HTMLDivElement | null)[]>([]);
  const [active,setActive] = useState(0);
  const work = exhibition[active];

  useEffect(() => {
    const path = track.current;
    const camera = stage.current;
    if (!path || !camera) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.querySelector<HTMLElement>(".studio-header");
    let frame = 0;
    let lastProgress = -1;
    let lastIndex = -1;
    let top = 0;
    let span = 1;
    let inset = 0;
    const measure = () => {
      inset = header?.getBoundingClientRect().height ?? 0;
      path.style.setProperty("--nav", `${inset}px`);
      top = path.getBoundingClientRect().top + window.scrollY;
      span = Math.max(1,path.clientHeight - camera.clientHeight);
      lastProgress = -1;
      schedule();
    };
    const draw = () => {
      frame = 0;
      if(window.scrollY + inset - top > 24) path.dataset.walked = "true";
      if (media.matches) return;
      const local = clamp((window.scrollY + inset - top) / span,0,1);
      // Hold the opening and closing artworks in focus at either end of the walk.
      const progress = clamp((local - .022) / .936,0,1) * (count - 1);
      if (Math.abs(progress - lastProgress) < .0001) return;
      lastProgress = progress;
      let i = 0;
      for (const element of pieces.current) {
        const distance = i++ - progress;
        if (!element) continue;
        const visible = Math.abs(distance) < 4.3;
        element.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;
        dimensions(distance).forEach((value,j) => element.style.setProperty(props[j],value));
      }
      const sweep = Math.sin(progress * Math.PI);
      camera.style.setProperty("--sweep",`${sweep * 2.4}deg`);
      camera.style.setProperty("--lift",`${Math.abs(sweep) * -12}px`);
      camera.style.setProperty("--progress",String(local));
      const next = Math.round(progress);
      if (next !== lastIndex) { lastIndex = next; setActive(next); }
    }

    function schedule() { if (!frame) frame = window.requestAnimationFrame(draw); }
    const resize = new ResizeObserver(measure);
    resize.observe(path);
    if (header) resize.observe(header);
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",measure);
    media.addEventListener("change",measure);
    measure();
    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",measure);
      media.removeEventListener("change",measure);
    };
  },[]);

  return <section ref={track} className={styles.walk} aria-labelledby="gallery-title" style={{"--steps":count - 1} as CSSProperties}>
    <div ref={stage} className={styles.sticky} style={{"--room":work.tone} as CSSProperties}>
      <div className={styles.walls} aria-hidden="true"/>
      <div className={styles.beams} aria-hidden="true"/>
      <div className={styles.floor} aria-hidden="true"/>
      <header className={styles.top}>
        <div><p>4Ever Yung · Digital exhibition</p><h1 id="gallery-title">The Collection</h1></div>
        <span className={`fy-scroll ${styles.guide}`}>Scroll down</span>
      </header>
      <div className={styles.camera} aria-hidden="true">
        <div className={styles.rail}>
          {exhibition.map((entry,i) => <div ref={el=>{pieces.current[i]=el;}} key={entry.src} className={styles.mount}
            style={Object.fromEntries([...dimensions(i).map((value,j) => [props[j],value]),["visibility",i < 5 ? "visible" : "hidden"]]) as CSSProperties}>
            <span className={styles.frame}><Image src={entry.src} alt="" fill loading={i < 4 ? "eager" : "lazy"} sizes="(max-width: 700px) 66vw, 660px" draggable={false}/></span>
            <span className={styles.plate}>FIG. {number(i+1)}</span>
          </div>)}
        </div>
      </div>
      <div className={styles.caption} aria-hidden="true">
        <div><p>Room {number(work.room)} · {work.category}</p><h2>{work.title}</h2></div>
        <span>{number(active+1)} <i>/</i> {number(count)}</span>
      </div>
      <div className={styles.meter} aria-hidden="true"/>
    </div>
    <ol className={styles.transcript} aria-label="Artwork in exhibition order">
      {exhibition.map((entry,i)=><li key={entry.src}>
        <figure>
          <div className={styles.stillImage}><Image src={entry.src} alt={entry.alt} fill sizes="(max-width: 700px) 90vw, 640px" loading="lazy"/></div>
          <figcaption><span>Fig. {number(i+1)} · {entry.category}</span><strong>{entry.title}</strong><span>{entry.alt}</span></figcaption>
        </figure>
      </li>)}
    </ol>
  </section>;
}
