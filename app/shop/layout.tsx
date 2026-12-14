import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Explore Percy Mathebula’s paintings, footwear and murals and request a quote.",
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
