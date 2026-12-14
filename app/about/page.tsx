import type { Metadata } from "next";
import styles from "@/components/ShopGallery.module.css";

export const metadata: Metadata = {
  title: "About Percy",
  description: "Meet Percy Mathebula and enter the 4Ever Yung exhibition of paintings, hand-painted footwear and murals.",
};

export default function About() {
  return (
    <div className={styles.museum}>
      <iframe allow="autoplay" title="4Ever Yung reception and exhibition" src="/museum/?reception#about" allowFullScreen />
    </div>
  );
}
