import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FounderPortraits } from "@/components/FounderPortraits";
import { services, socials } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "About Percy & 4Ever Yung",
  description: "The Art of Survival: meet Percy Mathebula and explore the story behind 4Ever Yung Graphics & Art.",
};

export default function About() {
  return <div className="about-museum">
    <section className="founder-exhibit" aria-labelledby="founder-name">
      <div className="shell">
        <div className="exhibit-label"><span>4EVER YUNG / ABOUT</span><span>FOUNDER EXHIBIT</span></div>
        <div className="founder-grid">
          <div className="founder-copy">
            <p className="tag">THE ART OF SURVIVAL</p>
            <h1 id="founder-name">Percy<br/><em>Mathebula.</em></h1>
            <p className="founder-intro">Also known as Percy Thebu Mapercent. Visual artist, photo and video creator, and founder of 4Ever Yung Graphics &amp; Art.</p>
            <div className="exhibit-text">
              <h2>From the Vaal to Bushbuckridge</h2>
              <p>Percy was born in the Vaal, Gauteng, and raised in Bushbuckridge, Mpumalanga. He remembers a home where creativity was part of everyday life: his father made things, his mother baked, and both encouraged him to express himself.</p>
              <h2>Finding a way through grief</h2>
              <p>After his mother died in 2012, Percy turned to art to make sense of his grief. In his artist statement, <em>The Art of Survival</em>, he describes how making art gave him a sense of purpose and helped him put into images feelings he found difficult to share in conversation.</p>
              <h2>What the work asks us to see</h2>
              <p>Percy brings his own experience to paintings that explore African history, from its struggles and triumphs to the wisdom carried through generations. His invitation is to look closely and notice what connects us across different backgrounds.</p>
            </div>
            <a className="founder-social" href={socials.facebook}>Percy’s Facebook profile</a>
          </div>
          <FounderPortraits/>
        </div>
      </div>
    </section>

    <section className="shell about-graphics" aria-labelledby="studio-story">
      <div className="exhibit-label light"><span>THE BUSINESS</span><span>GRAPHICS &amp; ART</span></div>
      <div className="studio-story-grid">
        <div><p className="tag">WHAT PERCY BUILT</p><h2 id="studio-story">4Ever Yung<br/><em>Graphics &amp; Art.</em></h2>
          <p className="lede">The graphics brings Percy’s painting into people’s lives: a portrait from a family photograph, an original wildlife piece, a pair of hand-painted shoes, or a wall transformed by a mural.</p>
          <p>Commissions begin with the customer’s reference or idea. Percy works on canvas, paper or wood for portraits, and takes on wearable pieces and larger work for specific spaces. The graphics offers delivery across South Africa; price, lead time and delivery are agreed directly with Percy.</p>
          <div className="about-links"><Link href="/shop/" className="button accent">Visit the shop</Link><Link href="/customization/" className="link">Explore customization</Link></div>
        </div>
        <figure className="studio-artifact">
          <div><Image src="/portfolio/6175.webp" alt="Four of Percy’s colourful painted portraits displayed side by side" fill sizes="(max-width: 760px) 90vw, 44vw"/></div>
          <figcaption>FROM THE COLLECTION / SELECTED PAINTINGS</figcaption>
        </figure>
      </div>
      <ul className="studio-services" aria-label="What the graphics makes">{services.map(s=><li key={s.name}><h3>{s.name}</h3><p>{s.detail}</p></li>)}</ul>
      <div className="about-archives"><h2>Explore the archive</h2><Link href="/gallery/" className="link">View the full gallery</Link><a className="link" href={socials.instagram}>Follow Percy on Instagram</a></div>
    </section>
  </div>;
}
