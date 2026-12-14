"use client";

import styles from "@/components/ShopGallery.module.css";
import { useEffect, useState } from "react";

export default function Gallery() {
  const [source, setSource] = useState("");
  useEffect(() => {
    if (location.hash === "#order") {
      location.replace("/shop/order/#order");
      return;
    }
    setSource("/museum/" + location.hash);
  }, []);
  return (
    <div className={styles.museum}>
      {source && (
        <iframe
          id="museum-shop"
          title="4Ever Yung museum gallery"
          allow="autoplay"
          allowFullScreen
          src={source}
          onLoad={event => event.currentTarget.focus()}
        />
      )}
    </div>
  );
}
