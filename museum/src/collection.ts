export type Work = {
  id: string
  title: string
  artist: string
  slug: string
  medium: string
  series: string
  ratio: number
  alternate?: string
  note: string
}
export type Rect = [left: number, top: number, right: number, bottom: number]
// Vertical pairs at the left and right edges of a canvas in the reference view.
export type Quad = [x1: number, y1: number, bottom1: number, x2: number, y2: number, bottom2: number]
export interface Room {
  id: string
  name: string
  bounds: Rect
  frame: Rect
  canvas: Rect
  left: Quad
  right: Quad
  works: [Work, Work, Work]
}
export const rooms: Room[] = [
  {
    id: 'salon',
    name: 'The Grand Salon',
    bounds: [181, 112, 1491, 780],
    frame: [454, 190, 1216, 606],
    canvas: [497, 229, 1173, 569],
    left: [11, 188, 554, 123, 240, 559],
    right: [1551, 264, 552, 1673, 189, 543],
    works: [
      {
        id: "6175",
        series: "Botanical portraits",
        title: "Botanical portraits",
        artist: "Percy Mathebula",
        slug: "botanical-portraits",
        medium: "Paintings",
        note: "A row of four painted portraits arranged side by side. Ask about this series or commission a portrait from your own reference.",
        ratio: 1.4397905759162304,
      },
      {
        id: "6176",
        series: "Botanical portraits",
        title: "Botanical portraits",
        artist: "Percy Mathebula",
        slug: "botanical-portraits",
        medium: "Paintings",
        note: "Blue-toned profile portrait with flowers and butterflies. Ask about this series or commission a portrait from your own reference.",
        ratio: 0.9145454545454546,
      },
      {
        id: "6177",
        series: "Botanical portraits",
        title: "Botanical portraits",
        artist: "Percy Mathebula",
        slug: "botanical-portraits",
        medium: "Paintings",
        note: "Portrait in blue framed by green leaves and blue flowers. Ask about this series or commission a portrait from your own reference.",
        ratio: 0.9151572926596759,
      },
    ],
  },
  {
    id: 'marble',
    name: 'The Marble Hall',
    bounds: [135, 60, 1445, 815],
    frame: [501, 266, 1158, 648],
    canvas: [545, 308, 1115, 607],
    left: [170, 462, 631, 221, 477, 635],
    right: [1472, 482, 630, 1518, 469, 627],
    works: [
      {
        id: "6180",
        series: "Wildlife studies",
        title: "Wildlife studies",
        artist: "Percy Mathebula",
        slug: "wildlife-studies",
        medium: "Paintings",
        note: "Six small wildlife panels including zebras and a giraffe. Ask about an original wildlife painting, or commission a new piece.",
        ratio: 0.9145454545454546,
      },
      {
        id: "6179",
        series: "Wildlife studies",
        title: "Wildlife studies",
        artist: "Percy Mathebula",
        slug: "wildlife-studies",
        medium: "Paintings",
        note: "Purple and gold giraffe on a dark background. Ask about an original wildlife painting, or commission a new piece.",
        ratio: 0.9151572926596759,
      },
      {
        id: "6174",
        series: "Wildlife studies",
        title: "Wildlife studies",
        artist: "Percy Mathebula",
        slug: "wildlife-studies",
        medium: "Paintings",
        note: "A brightly painted blue frog among red flowers. Ask about an original wildlife painting, or commission a new piece.",
        ratio: 0.7090909090909091,
      },
    ],
  },
  {
    id: 'garden',
    name: 'The Garden Room',
    bounds: [303, 62, 1496, 759],
    frame: [533, 239, 1184, 591],
    canvas: [566, 273, 1151, 561],
    left: [-16, 168, 555, 51, 204, 555],
    right: [1588, 246, 553, 1676, 196, 555],
    works: [
      {
        id: "6187",
        series: "Colourful exterior mural",
        title: "Colourful exterior mural",
        artist: "Percy Mathebula",
        slug: "exterior-mural",
        medium: "Murals",
        note: "Exterior mural with a rainbow, green field and painted cartoon figures. Commission a mural for your space. Share the wall dimensions and location when you message Percy.",
        ratio: 1.332794830371567,
      },
      {
        id: "6185",
        series: "Group portrait",
        title: "Group portrait",
        artist: "Percy Mathebula",
        slug: "group-portrait",
        medium: "Paintings",
        note: "Close-up of the warm-toned painted group portrait. Commission a group portrait from a reference photo. Percy can discuss the size, surface and timing.",
        ratio: 0.7496969696969698,
        alternate: '6186',
      },
      {
        id: "6188",
        series: "Colourful exterior mural",
        title: "Colourful exterior mural",
        artist: "Percy Mathebula",
        slug: "exterior-mural",
        medium: "Murals",
        note: "A closer view of the mural with the artist standing in front. Commission a mural for your space. Share the wall dimensions and location when you message Percy.",
        ratio: 0.7496969696969698,
      },
    ],
  },
  {
    id: 'blue',
    name: 'The Blue Salon',
    bounds: [148, 95, 1524, 782],
    frame: [542, 215, 1137, 609],
    canvas: [586, 260, 1094, 570],
    left: [-5, 246, 551, 99, 291, 551],
    right: [1578, 303, 552, 1677, 253, 550],
    works: [
      {
        id: "6173",
        series: "Floral figure studies",
        title: "Floral figure studies",
        artist: "Percy Mathebula",
        slug: "floral-figure-studies",
        medium: "Paintings",
        note: "Four stylised figure paintings with floral compositions on pink panels. Ask about the original series or commission a floral figure study.",
        ratio: 0.7193939393939394,
      },
      {
        id: "6181",
        series: "Hand-painted sneakers",
        title: "Hand-painted sneakers",
        artist: "Percy Mathebula",
        slug: "painted-sneakers",
        medium: "Custom Shoes",
        note: "A pair of white sneakers painted with colourful illustrated details. Request a custom design. Tell Percy your shoe size and whether you have a pair to customise.",
        ratio: 0.751503006012024,
      },
      {
        id: "6178",
        series: "Botanical portraits",
        title: "Botanical portraits",
        artist: "Percy Mathebula",
        slug: "botanical-portraits",
        medium: "Paintings",
        note: "Portrait with brightly coloured birds on a yellow canvas. Ask about this series or commission a portrait from your own reference.",
        ratio: 0.9145454545454546,
      },
    ],
  },
  {
    id: 'modern',
    name: 'The Modern Wing',
    bounds: [218, 132, 1454, 741],
    frame: [560, 265, 1187, 643],
    canvas: [564, 269, 1183, 639],
    left: [132, 376, 615, 189, 396, 612],
    right: [1452, 405, 609, 1536, 381, 611],
    works: [
      {
        id: "6182",
        series: "Painted slip-ons",
        title: "Painted slip-ons",
        artist: "Percy Mathebula",
        slug: "painted-slip-ons",
        medium: "Custom Shoes",
        note: "Black slip-ons with hand-painted panels, surrounded by paint jars. Request a quote for your own hand-painted slip-ons. Include a colour or design idea.",
        ratio: 1.3345195729537367,
      },
      {
        id: "6184",
        series: "Painted slip-ons",
        title: "Painted slip-ons",
        artist: "Percy Mathebula",
        slug: "painted-slip-ons",
        medium: "Custom Shoes",
        note: "Close-up of red, blue and gold details on the painted slip-ons. Request a quote for your own hand-painted slip-ons. Include a colour or design idea.",
        ratio: 0.751503006012024,
      },
      {
        id: "6183",
        series: "Painted slip-ons",
        title: "Painted slip-ons",
        artist: "Percy Mathebula",
        slug: "painted-slip-ons",
        medium: "Custom Shoes",
        note: "Side views of the painted slip-ons with brushes and paints. Request a quote for your own hand-painted slip-ons. Include a colour or design idea.",
        ratio: 0.6957328385899815,
      },
    ],
  },
]
// From the central painting, the tour turns right and follows the long wall.
export const itinerary = (room: Room) => [room.works[0], room.works[2], room.works[1]]
export const works = rooms.flatMap(itinerary)
export const roomOf = (work: Work) => rooms.findIndex((room) => room.works.includes(work))
export const num = (n: number) => String(n).padStart(2, '0')
export const wrap = (n: number, length = rooms.length) => ((n % length) + length) % length
