"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const portraits = [
  { src: "/studio/percy-editorial.jpg", alt: "Percy Mathebula in a red varsity jacket seated on outdoor benches", label: "Percy Mathebula · Red varsity jacket", position: "50% 49%" },
  { src: "/studio/percy-portrait.jpg", alt: "Percy Mathebula in a blue cap and green jacket, in a graphics portrait", label: "Percy Mathebula · Graphics portrait", position: "50% 40%" },
];

export function FounderPortraits() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReduced(media.matches);
    const visibility = () => setVisible(!document.hidden);
    motion();
    visibility();
    media.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    return () => { media.removeEventListener("change", motion); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  useEffect(() => {
    if (!playing || hover || reduced || !visible) return;
    const id = window.setTimeout(() => setIndex((value) => (value + 1) % portraits.length), 6500);
    return () => window.clearTimeout(id);
  }, [index, playing, hover, reduced, visible]);

  function move(offset: number) {
    setPlaying(false);
    setIndex((value) => (value + offset + portraits.length) % portraits.length);
  }

  return <figure className="founder-portrait-case" aria-label="Founder portrait slideshow"
    onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
    <div className="portrait-track">
      {portraits.map((portrait, i) => <div key={portrait.src} className="portrait-slide" data-current={i === index} aria-hidden={i !== index}>
        <Image src={portrait.src} alt={portrait.alt} fill preload={i === 0} sizes="(max-width: 760px) 90vw, 42vw" style={{objectPosition: portrait.position}}/>
      </div>)}
    </div>
    <figcaption className="portrait-caption"><span>{portraits[index].label}</span><span>0{index + 1} / 0{portraits.length}</span></figcaption>
    <div className="portrait-controls">
      <button type="button" onClick={() => move(-1)} aria-label="Previous portrait">‹</button>
      <button type="button" className="portrait-play" disabled={reduced} onClick={() => setPlaying((value) => !value)}>{reduced ? "Reduced motion" : playing ? "Pause slideshow" : "Play slideshow"}</button>
      <button type="button" onClick={() => move(1)} aria-label="Next portrait">›</button>
    </div>
  </figure>;
}
