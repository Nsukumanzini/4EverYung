import type { Metadata } from "next";
import { ShopGallery } from "@/components/ShopGallery";
import styles from "@/components/ShopGallery.module.css";

export const metadata: Metadata = {
  title: "Graphics Shop",
  description: "Browse Percy Mathebula’s artwork and request a quote for paintings, custom footwear or murals.",
};

export default function Shop() {
  return <div className={styles.shop}><div className="shell">
    <header className={styles.masthead}>
      <div><p className="tag">4Ever Yung · Graphics shop</p><h1>Collect the <em>work.</em></h1></div>
      <p>Explore Percy’s work, choose a piece or commission, and request a quote on WhatsApp.</p>
    </header>
    <ShopGallery/>
  </div></div>;
}
