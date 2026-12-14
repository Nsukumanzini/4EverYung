import { exhibition } from './percy-exhibition'
export type Work = {
  id: string
  title: string
  artist: string
  slug: string
  medium: string
  series: string
  frameRatio?: number
  ratio: number
  alternate?: string
  note: string
  inspiration?: string
  detail?: string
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
        ...exhibition[0],
        id: "7101",
        artist: "Percy Mathebula",
        slug: exhibition[0].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7092219885851607,
        frameRatio: 1.4397905759162304,
        alternate: '7111',
      },
      {
        ...exhibition[8],
        id: "7109",
        artist: "Percy Mathebula",
        slug: exhibition[8].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7117296222664016,
        frameRatio: 0.9145454545454546,
      },
      {
        ...exhibition[1],
        id: "7102",
        artist: "Percy Mathebula",
        slug: exhibition[1].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7140039447731755,
        frameRatio: 0.9151572926596759,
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
        ...exhibition[2],
        id: "7103",
        artist: "Percy Mathebula",
        slug: exhibition[2].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Triptych",
        ratio: 0.9010848755583918,
        frameRatio: 0.9145454545454546,
      },
      {
        ...exhibition[3],
        id: "7104",
        artist: "Percy Mathebula",
        slug: exhibition[3].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7129909365558912,
        frameRatio: 0.9151572926596759,
      },
      {
        ...exhibition[9],
        id: "7110",
        artist: "Percy Mathebula",
        slug: exhibition[9].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Mixed media",
        ratio: 0.7129909365558912,
        frameRatio: 0.7090909090909091,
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
        ...exhibition[5],
        id: "7106",
        artist: "Percy Mathebula",
        slug: exhibition[5].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7195273631840796,
        frameRatio: 1.332794830371567,
      },
      {
        ...exhibition[7],
        id: "7108",
        artist: "Percy Mathebula",
        slug: exhibition[7].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7192880070032098,
        frameRatio: 0.7496969696969698,
      },
      {
        ...exhibition[6],
        id: "7107",
        artist: "Percy Mathebula",
        slug: exhibition[6].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7012401352874859,
        frameRatio: 0.7496969696969698,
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
        ...exhibition[4],
        id: "7105",
        artist: "Percy Mathebula",
        slug: exhibition[4].title.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, ''),
        medium: "Painting",
        ratio: 0.7066666666666667,
        frameRatio: 0.7193939393939394,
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
