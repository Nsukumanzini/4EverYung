export const socials = {
  facebook: "https://www.facebook.com/percy.thebu.mapercent",
  instagram: "https://www.instagram.com/mapercent_imart/",
  email: "mailto:percymapercent4@gmail.com",
  phone: "tel:+27711692477",
  whatsapp: "https://wa.me/27848534360",
};

export const services = [
  { name: "Hand-painted portraits", detail: "Portraits from your reference on canvas, paper or wood, in sizes A4 to A1." },
  { name: "Wildlife art", detail: "Paintings inspired by wildlife and landscapes. Share a reference for a custom piece." },
  { name: "Custom T-shirts", detail: "Send your design idea and size for a hand-painted tee." },
  { name: "Custom shoes", detail: "Bring your shoes and an idea for a custom painted design." },
  { name: "Murals", detail: "Share your idea, wall dimensions and a photo of the space." },
  { name: "Custom painting", detail: "Tell Percy which details to keep and what to change." },
] as const;

type Category = "Visual Art" | "Graphics" | "Film";
type Work = { title: string; category: Category; label: string; detail: string; href: string; theme: string; image?: string; alt?: string };
export const work: Work[] = [
  {
    title: "Pencil study", category: "Visual Art", label: "From the photo archive",
    detail: "Pencil lines and a red heart, shared in Percy’s public photo archive.",
    href: "https://www.facebook.com/photo/?fbid=2167307923873286&set=a.112062016064564",
    theme: "art", image: "/studio/sketch-study.jpg", alt: "A light pencil sketch with a red outlined heart",
  },
  {
    title: "Meet Percy", category: "Graphics", label: "Artist portrait",
    detail: "Get to know Percy Mathebula, the artist behind 4Ever Yung.",
    href: "/about/", theme: "photo", image: "/studio/percy-editorial.jpg",
    alt: "Percy seated in a red varsity jacket and trainers",
  },
  {
    title: "63 ‘Gods’", category: "Film", label: "From Percy’s Facebook",
    detail: "A music release shared by Percy. See the original post for the artists and credits.",
    href: "https://www.facebook.com/percy.thebu.mapercent/posts/pfbid0XNtqMCFWSv2bTQbTenG5stP8USpajfqSSe76UQuhmJpkVHHUzMhcSYQXyAVovbNWl",
    theme: "film",
  },
];

export type ArtworkGroup = { title: string; category: "Paintings" | "Custom Shoes" | "Murals"; photos: {src: string; alt: string}[] };
const art = (n: number, alt: string) => ({src: `/portfolio/${n}.webp`, alt});
export const collections: ArtworkGroup[] = [
  {title:"Botanical portraits",category:"Paintings",photos:[
    art(6175,"A row of four painted portraits arranged side by side"),
    art(6176,"Blue-toned profile portrait with flowers and butterflies"),
    art(6177,"Portrait in blue framed by green leaves and blue flowers"),
    art(6178,"Portrait with brightly coloured birds on a yellow canvas")]},
  {title:"Wildlife studies",category:"Paintings",photos:[
    art(6174,"A brightly painted blue frog among red flowers"),
    art(6179,"Purple and gold giraffe on a dark background"),
    art(6180,"Six small wildlife panels including zebras and a giraffe")]},
  {title:"Hand-painted sneakers",category:"Custom Shoes",photos:[
    art(6181,"A pair of white sneakers painted with colourful illustrated details")]},
  {title:"Painted slip-ons",category:"Custom Shoes",photos:[
    art(6182,"Black slip-ons with hand-painted panels, surrounded by paint jars"),
    art(6183,"Side views of the painted slip-ons with brushes and paints"),
    art(6184,"Close-up of red, blue and gold details on the painted slip-ons")]},
  {title:"Colourful exterior mural",category:"Murals",photos:[
    art(6187,"Exterior mural with a rainbow, green field and painted cartoon figures"),
    art(6188,"A closer view of the mural with the artist standing in front")]},
  {title:"Group portrait",category:"Paintings",photos:[
    art(6186,"An artist holding a painting of a laughing group"),
    art(6185,"Close-up of the warm-toned painted group portrait")]},
  {title:"Floral figure studies",category:"Paintings",photos:[
    art(6173,"Four stylised figure paintings with floral compositions on pink panels")]},
];
