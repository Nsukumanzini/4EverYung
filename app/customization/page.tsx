import type { Metadata } from "next";
import Image from "next/image";
import { CustomBrief } from "./CustomBrief";
import styles from "./customization.module.css";

export const metadata: Metadata = {
  title: "Customization",
  description: "Plan a custom painting, hand-painted footwear, T-shirt or mural with Percy Mathebula at 4Ever Yung.",
  alternates: { canonical: "https://forever-yung-art.nsukuog.chatgpt.site/customization/" },
};

export default function CustomizationPage() {
  return <div className={styles.page}>
    <div className="shell">
      <section className={styles.hero} aria-labelledby="custom-title">
        <div className={styles.intro}>
          <p className={styles.kicker}>4Ever Yung · Custom artwork</p>
          <h1 id="custom-title">Make it yours.</h1>
          <p>Turn a favourite photograph into a portrait, personalise a pair of shoes, or bring colour to a wall. Tell Percy what you have in mind and he’ll discuss what’s possible.</p>
          <a className={styles.button} href="#services">Start your brief</a>
        </div>
        <figure className={styles.example}>
          <div><Image priority src="/portfolio/6181.webp" alt="White sneakers painted with colourful illustrated characters" fill sizes="(max-width: 700px) 90vw, 45vw" /></div>
          <figcaption>From the graphics · Hand-painted sneakers</figcaption>
        </figure>
      </section>
      <section className={styles.brief} id="services" aria-labelledby="brief-title">
        <div>
          <p className={styles.kicker}>Project enquiry</p>
          <h2 id="brief-title">Tell Percy what you’d like.</h2>
          <p>Share the size, colours or reference you have in mind. If you need it by a certain date, mention that too. Percy will confirm pricing, timing and delivery directly.</p>
        </div>
        <CustomBrief/>
      </section>
    </div>
  </div>;
}
