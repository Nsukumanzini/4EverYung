import { works } from "@/museum/src/collection";
export const states = ["Available", "Reserved", "Sold", "Unavailable"] as const;
export const stages = [
  "New",
  "In progress",
  "Ready",
  "Completed",
  "Cancelled",
] as const;
export const pricingModes = ["Price", "Quote", "Both"] as const;
export type Piece = {
  id: string;
  title: string;
  medium: string;
  note: string;
  pricing: (typeof pricingModes)[number];
  price: number | null;
  availability: (typeof states)[number];
  image: string;
  updated?: number;
};
export type RequestRow = {
  id: string;
  kind: "orders" | "customizations";
  contact: string;
  name?: string;
  phone?: string;
  email?: string;
  delivery?: string;
  instructions?: string;
  service?: string;
  idea?: string;
  artworkId?: string;
  attachments?: { name: string; size: number; chunks: number }[];
  items?: { id: string; title: string; price: number | null }[];
  intent?: string;
  total?: number | null;
  paid?: boolean;
  paidAt?: number;
  amount?: number | null;
  summary: string;
  fileCount: number;
  date: number;
  status: (typeof stages)[number];
  notes: string;
};
export const originals: Piece[] = works.map((w) => ({
  id: w.id,
  title: w.title,
  medium: w.medium,
  note: w.note,
  pricing: "Quote",
  price: null,
  availability: "Available",
  image: "/museum/catalog/" + w.id + ".webp",
}));
export function mergeArt(entries: Piece[]) {
  return originals.map((work) => {
    const entry = entries.find((e) => e.id === work.id);
    if (!entry) return work;
    const price =
      typeof entry.price === "number" && entry.price > 0 ? entry.price : null;
    const pricing: Piece["pricing"] =
      !price || entry.pricing === "Quote"
        ? "Quote"
        : entry.pricing === "Both"
          ? "Both"
          : "Price";
    return {
      ...work,
      pricing,
      price: pricing === "Quote" ? null : price,
      availability: states.includes(entry.availability)
        ? entry.availability
        : "Available",
    };
  });
}
export const money = (p: number | null) =>
  p === null
    ? "Price on request"
    : new Intl.NumberFormat("en-ZA", {
        style: "currency",
        currency: "ZAR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(p);
