export type Product = {
  id: string;
  name: string;
  category: "earbuds" | "earphones" | "speakers" | "gadgets";
  price: number;
  originalPrice?: number;
  rating: number;
  image: string;
  description: string;
  features: string[];
  badge?: string;
};

export const categories = [
  { id: "all", label: "All Products" },
  { id: "earbuds", label: "Earbuds" },
  { id: "earphones", label: "Earphones" },
  { id: "speakers", label: "Speakers" },
  { id: "gadgets", label: "Gadgets" },
] as const;

export const products: Product[] = [
  {
    id: "1",
    name: "Leaf Pro Buds",
    category: "earbuds",
    price: 4999.99,
    originalPrice: 1999.99,
    rating: 4.8,
    image: "/images/earbuds-1.jpg",
    description: "Premium ANC earbuds with spatial audio and 50hr battery life.",
    features: ["Active Noise Cancellation", "Spatial Audio", "50hr Battery", "IPX5 Waterproof"],
    badge: "Best Seller",
  },
  {
    id: "2",
    name: "Leaf Air Pods",
    category: "earbuds",
    price: 2599,
    rating: 4.5,
    image: "/images/earbuds-2.jpg",
    description: "Lightweight earbuds with crystal-clear audio and seamless connectivity.",
    features: ["Bluetooth 5.3", "Touch Controls", "50hr Battery", "Fast Charging"],
  },
  {
    id: "3",
    name: "Leaf Wired Pro",
    category: "earphones",
    price: 999.99,
    originalPrice: 450.50,
    rating: 4.6,
    image: "/images/earphones-1.jpg",
    description: "Hi-res wired earphones with detachable cable and balanced armature drivers.",
    features: ["Hi-Res Audio", "Detachable Cable", "Balanced Armature", "Aluminum Body"],
    badge: "New",
  },
  {
    id: "4",
    name: "Flex Neckband X",
    category: "earphones",
    price: 1500,
    rating: 4.3,
    image: "/images/earphones-2.jpg",
    description: "Comfortable neckband earphones with magnetic earbuds and deep bass.",
    features: ["Magnetic Earbuds", "Deep Bass", "45hr Playtime", "Quick Charge"],
  },
  {
    id: "5",
    name: "Leaf Boom 360",
    category: "speakers",
    price: 2500,
    originalPrice: 1200.99,
    rating: 4.9,
    image: "/images/speaker-1.jpg",
    description: "360° surround sound speaker with RGB lighting and thunderous bass.",
    features: ["360° Sound", "RGB Lighting", "65W Output", "Party Mode"],
    badge: "Top Rated",
  },
  {
    id: "6",
    name: "Mini Cube Speaker",
    category: "speakers",
    price: 3999.99,
    rating: 4.4,
    image: "/images/speaker-2.jpg",
    description: "Portable mini speaker with surprisingly powerful sound in a compact body.",
    features: ["Portable Design", "24hr Battery", "IPX7 Waterproof", "TWS Pairing"],
  },
  {
    id: "7",
    name: "SmartBand Ultra",
    category: "gadgets",
    price: 1999.99,
    rating: 4.7,
    image: "/images/gadget-1.jpg",
    description: "Advanced fitness tracker with AMOLED display and health monitoring.",
    features: ["AMOLED Display", "SpO2 Monitor", "14-Day Battery", "100+ Watch Faces"],
    badge: "Hot",
  },
  {
    id: "8",
    name: "PowerBank Turbo",
    category: "gadgets",
    price: 3999.99,
    rating: 4.5,
    image: "/images/gadget-2.jpg",
    description: "20000mAh power bank with 65W fast charging and sleek design.",
    features: ["20000mAh", "65W Fast Charge", "USB-C PD", "LED Display"],
  },
];
