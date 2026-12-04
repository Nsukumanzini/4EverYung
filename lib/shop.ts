import { collections, socials } from "./portfolio";

const details = [
  ["botanical-portraits","Ask about this series or commission a portrait from your own reference."],
  ["wildlife-studies","Ask about an original wildlife painting, or commission a new piece."],
  ["painted-sneakers","Request a custom design. Tell Percy your shoe size and whether you have a pair to customise."],
  ["painted-slip-ons","Request a quote for your own hand-painted slip-ons. Include a colour or design idea."],
  ["exterior-mural","Commission a mural for your space. Share the wall dimensions and location when you message Percy."],
  ["group-portrait","Commission a group portrait from a reference photo. Percy can discuss the size, surface and timing."],
  ["floral-figure-studies","Ask about the original series or commission a floral figure study."],
] as const;
export const catalogue = collections.map((entry,i)=>({...entry, id:details[i][0], detail:details[i][1]}));
export const filters = ["All","Paintings","Custom Shoes","Murals"] as const;
export type Listing = typeof catalogue[number];
export function orderUrl(ids: string[]) {
  const selected = ids.map(id=>catalogue.find(item=>item.id===id)).filter(Boolean);
  if(!selected.length) return socials.whatsapp;
  const message = ["Hi Percy! I’m interested in ordering from 4Ever Yung:",
    ...selected.map((item,i)=>`${i+1}. ${item!.title} (${item!.category})`),
    "Could you confirm availability or commission options, pricing in rand, lead time and delivery? Thanks!"
  ].join("\n");
  return `${socials.whatsapp}?text=${encodeURIComponent(message)}`;
}
