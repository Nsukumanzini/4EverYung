import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PendulumHero } from "@/components/PendulumHero";
import { catalogue } from "@/lib/shop";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: "Paintings, Wearable Art & Murals",
  description: "Explore original paintings, hand-painted footwear and murals by Percy Mathebula, the artist behind 4Ever Yung Graphics & Art. Browse the collection or commission a piece.",
};

const features = [
  { entry: catalogue[0], image: 1, title: "Botanical portraits", copy: "Blue-toned portraits framed by flowers, foliage and butterflies.", label: "Paintings" },
  { entry: catalogue[2], image: 0, title: "Hand-painted sneakers", copy: "Illustrated details turn a familiar pair of sneakers into wearable art.", label: "Wearable art" },
  { entry: catalogue[4], image: 0, title: "Exterior mural", copy: "A rainbow and playful painted figures bring colour to an exterior wall.", label: "Murals" },
];

export default function Home() {
  return <div className={styles.home}>
    <div className={`shell ${styles.intro}`}>
      <div>
        <p className={styles.kicker}>4Ever Yung Graphics &amp; Art</p>
        <p className={styles.masthead} aria-hidden="true">Art beyond<br/>the frame<span>.</span></p>
      </div>
      <div className={styles.introCopy}>
        <p>Original paintings, hand-painted footwear and murals by Percy Mathebula. Explore the work or commission a piece of your own.</p>
        <div className={styles.actions}>
          <Link className={styles.bright} href="/gallery/">Enter the gallery</Link>
          <Link className={styles.ghost} href="/shop/">Visit the shop</Link>
        </div>
      </div>
    </div>
    <div className={styles.pendulum}><PendulumHero/></div>
    <section id="featured" className={`shell ${styles.section}`} aria-labelledby="collection-title">
      <header className={styles.sectionHead}>
        <div><p className={styles.kicker}>From the collection</p><h2 id="collection-title">Selected works</h2></div>
        <p>Three ways Percy works with colour: on canvas, on footwear and at the scale of a wall.</p>
      </header>
      <div className={styles.works}>
        {features.map(({entry,image,title,copy,label}) => <article className={styles.work} key={entry.id}>
          <Link className={styles.workLink} href={`/shop/#${entry.id}`} aria-label={`View ${title.toLowerCase()} in the shop`}>
            <div className={styles.art}>
              <Image src={entry.photos[image].src} alt={entry.photos[image].alt} fill sizes="(max-width: 700px) 88vw, (max-width: 950px) 46vw, 31vw"/>
            </div>
            <div className={styles.plaque}>
              <p className={styles.kicker}>{label}</p>
              <h3>{title}</h3>
              <p>{copy}</p>
              <span className={styles.workAction}>View in shop</span>
            </div>
          </Link>
        </article>)}
      </div>
    </section>
    <section className={`shell ${styles.artist}`} aria-labelledby="artist-title">
      <figure className={styles.portrait}>
        <div><Image src="/studio/percy-editorial.jpg" alt="Percy Mathebula seated in a red varsity jacket and trainers" fill sizes="(max-width: 700px) 88vw, 42vw"/></div>
        <figcaption>Percy Mathebula · Artist and founder</figcaption>
      </figure>
      <div className={styles.artistCopy}>
        <p className={styles.kicker}>Behind the work</p>
        <h2 id="artist-title">Meet Percy<br/>Mathebula</h2>
        <p>Known as Percy Thebu Mapercent, he’s the artist behind 4Ever Yung. His portfolio moves from botanical and wildlife studies to wearable pieces and painted walls.</p>
        <Link className={styles.ghost} href="/about/">Read Percy’s story</Link>
      </div>
    </section>
    <section className={`shell ${styles.commission}`} aria-labelledby="commission-title">
      <div>
        <p className={styles.kicker}>Customization</p>
        <h2 id="commission-title">Have a piece in mind?</h2>
        <p>A portrait from a favourite photograph. A custom pair of shoes. A mural for your space. Share your reference, the size and when you’d like it, so Percy can discuss options and pricing.</p>
      </div>
      <Link className={styles.bright} href="/customization/#services">Explore customization</Link>
    </section>
  </div>;
}
