export const catalog = [
  [
    17,
    "Safi utility jacket",
    12500,
    "Women",
    "Olive",
    "A cropped waxed cotton shell with a high collar, adjustable hem and deep patch pockets.",
  ],
  [
    15,
    "Kito knit polo",
    5400,
    "Men",
    "Oat",
    "A soft ribbed knit with a generous open collar and dropped shoulders.",
  ],
  [
    5,
    "Drape maxi dress",
    8900,
    "Women",
    "Espresso",
    "A fluid asymmetric neckline and a gathered waist that opens into a full skirt.",
  ],
  [
    6,
    "Maji striped shirt",
    6800,
    "Men",
    "Sky stripe",
    "A relaxed cotton poplin shirt with a fine blue stripe, cut long for layering.",
  ],
  [
    3,
    "Linen waistcoat",
    5900,
    "Women",
    "Butter",
    "A fitted linen waistcoat with a curved hem and tonal buttons.",
  ],
  [
    16,
    "Anga linen shirt",
    6200,
    "Women",
    "Clay",
    "A longline linen shirt with dropped shoulders and a generous cuff.",
  ],
  [
    9,
    "Mji leather jacket",
    15900,
    "Men",
    "Ink",
    "A roomy zip jacket with a point collar and gathered hem.",
  ],
  [
    7,
    "Siku heavyweight tee",
    2400,
    "Men",
    "Chalk",
    "A straight-cut cotton crew neck with a thick ribbed collar.",
  ],
  [
    21,
    "Supreme Winter Sweater",
    15600,
    "Men",
    "White",
    "A hooded pullover with a front pouch pocket.",
  ],
  [
    22,
    "Winter School Bag",
    15600,
    "Children",
    "Navy",
    "A structured backpack with a front pocket.",
  ],
  [
    23,
    "Winter Sweater",
    15600,
    "Children",
    "Blush",
    "A pink knit set with a coordinating cardigan.",
  ],
  [
    24,
    "Floral Dress",
    15600,
    "Children",
    "Pink",
    "A short-sleeved floral dress and matching shrug.",
  ],
  [
    25,
    "Track Jacket",
    15600,
    "Men",
    "Monochrome",
    "A two-tone zip-front track jacket.",
  ],
  [
    26,
    "Checked Tote",
    15600,
    "Women",
    "Rose",
    "A woven carryall with twin handles.",
  ],
  [27, "Sport Watch", 15600, "Men", "Lime", "A bright adjustable sport watch."],
  [
    28,
    "Tailored Blazer",
    15600,
    "Women",
    "Black",
    "A fitted blazer with notch lapels.",
  ],
  [29, "Leather Wallet", 15600, "Men", "Chestnut", "A compact bifold wallet."],
  [
    30,
    "Quilted Jacket",
    15600,
    "Men",
    "Charcoal",
    "An insulated zip-up jacket with a stand collar.",
  ],
  [
    31,
    "Bear Playsuit",
    15600,
    "Children",
    "Cocoa",
    "A hooded animal playsuit.",
  ],
] as const;
export const itemSizes = (id: number) =>
  [22, 26, 27, 29].includes(id) ? ["One size"] : sizes;
export const swatches = [
  "#626041",
  "#e2cfb3",
  "#472e25",
  "#b5c5df",
  "#f6e4a6",
  "#b3512e",
  "#292728",
  "#f9f9f7",
  "#fff",
  "#142744",
  "#ffcaca",
  "#e36997",
  "#191919",
  "#ac5476",
  "#a4c415",
  "#222",
  "#64352f",
  "#333",
  "#895a34",
];
export const categories = [
  { name: "Classic", ids: [28, 29, 30, 15, 16] },
  { name: "Jackets", ids: [17, 9] },
  { name: "Shirts", ids: [6, 16] },
  { name: "Dresses", ids: [5] },
  { name: "Tops", ids: [15, 3, 7] },
];
export const edits = [
  { title: "Earth Tones", img: "/look/campaign.webp", ids: [17, 15, 5, 16] },
  { title: "Golden Hour", img: "/earth/edit0.webp", ids: [5, 3, 16, 17] },
  { title: "After Hours", img: "/earth/edit1.webp", ids: [9, 7, 6, 15] },
];
export const position = (id: number) => catalog.findIndex((p) => p[0] === id);
export const photo = (id: number, flat = false) =>
  id >= 21
    ? "/catalog/" + id + ".webp"
    : "/earth/" + (flat ? "2cf" : "295") + "-" + position(id) + ".webp";
export const sizes = ["XS", "S", "M", "L", "XL"];
export const money = (v: number) => "KSh " + v.toLocaleString("en-US");
export type Line = { id: number; size: string };
export const product = (id: number) => catalog.find((p) => p[0] === id)!;
export const key = (l: Line) => l.id + l.size;
export const stages = ["To pack", "Packed", "With rider", "Delivered"];
export const initialStock: Record<string,number>={"17XS":2,"9XL":1,"6S":0}
export const initialOrders=[
    {
      name: "Jade A.",
      total: 9200,
      stage: 1,
      delivery: "Nairobi",
      items: "Drape maxi dress / S",
    },
    {
      name: "Nelson K.",
      total: 2700,
      stage: 0,
      delivery: "Nairobi",
      items: "Siku heavyweight tee / L",
    },
    {
      name: "Amina M.",
      total: 5400,
      stage: 0,
      delivery: "Pickup",
      items: "Kito knit polo / M",
    },
    {
      name: "David K.",
      total: 12800,
      stage: 2,
      delivery: "Nairobi",
      items: "Safi utility jacket / L",
    },
    {
      name: "Zuri W.",
      total: 6200,
      stage: 3,
      delivery: "Pickup",
      items: "Anga linen shirt / XS",
    },
    {
      name: "Kai O.",
      total: 7100,
      stage: 3,
      delivery: "Nairobi",
      items: "Maji striped shirt / XL",
    },
  ];
