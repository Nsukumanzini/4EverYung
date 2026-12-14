import { works } from "@/museum/src/collection";
export const states = ["Available", "Reserved", "Sold", "Unavailable"] as const;
export const stages = [
  "New",
  "In progress",
  "Ready",
  "Completed",
  "Cancelled",
] as const;
export type Piece = {
  id: string;
  title: string;
  medium: string;
  note: string;
  price: number | null;
  availability: (typeof states)[number];
  image: string;
  updated?: number;
};
export type RequestRow = {
  id: string;
  kind: "orders" | "customizations";
  contact: string;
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
  price: null,
  availability: "Available",
  image: "/museum/catalog/" + w.id + ".webp",
}));
export function mergeArt(entries: Piece[]) {
  const map = new Map(originals.map((x) => [x.id, x]));
  for (const x of entries) map.set(x.id, x);
  return Array.from(map.values()).sort(
    (a, b) => (b.updated || 0) - (a.updated || 0),
  );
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
