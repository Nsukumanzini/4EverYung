"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { socials } from "@/lib/portfolio";
import styles from "./StudioCreditsFooter.module.css";

export function StudioCreditsFooter() {
  const plaque = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = plaque.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.entered = "true";
      observer.disconnect();
    }, { threshold: 0.18 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <footer className={styles.museum} aria-labelledby="studio-credits-title">
    <div className={`shell ${styles.room}`}>
      <div className={styles.wallLabel}>
        <span>4Ever Yung · Graphics &amp; Art</span><span>Studio credits</span>
      </div>
      <div className={styles.plaque} ref={plaque}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Artist &amp; founder</p>
          <h2 id="studio-credits-title">Percy Mathebula</h2>
          <p>Paintings, hand-painted footwear and murals from the 4Ever Yung studio.</p>
        </div>
        <Link className={styles.stamp} href="/" aria-label="4Ever Yung home">
          <Image src="/studio/4ever-yung-logo-transparent.png" width={1536} height={1024} sizes="(max-width: 550px) 115px, 180px" alt="4Ever Yung Graphics & Art"/>
        </Link>
        <nav className={styles.links} aria-label="Studio credits and studio links">
          <Link href="/about/">About the artist</Link>
          <Link href="/customization/">Customization</Link>
          <a href={socials.instagram}>Instagram</a>
          <a href={socials.facebook}>Facebook</a>
        </nav>
      </div>
      <div className={styles.base}>
        <span>4Ever Yung Graphics &amp; Art</span>
        <a href="#content">Back to top</a>
      </div>
    </div>
  </footer>;
}
