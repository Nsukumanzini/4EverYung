"use client";
import { useEffect } from "react";
export default function ShopRedirect() {
  useEffect(() => {
    const destination = location.hash === "#order" ? "/shop/order/" : "/gallery/";
    location.replace(destination + location.search + location.hash);
  }, []);
  return <a href="/gallery/">Enter the gallery</a>;
}
