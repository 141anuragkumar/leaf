export type ProductVariant = {
  id: string;
  color?: string;
  colorHex?: string;
  size?: string;
  price: number;
  originalPrice?: number;
  stock: number;
};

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
  variants?: ProductVariant[];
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
    variants: [
      { id: "1-black", color: "Black", colorHex: "#1a1a1a", price: 4999.99, originalPrice: 1999.99, stock: 12 },
      { id: "1-white", color: "White", colorHex: "#f5f5f5", price: 5199.99, originalPrice: 2199.99, stock: 8 },
      { id: "1-blue", color: "Blue", colorHex: "#1e40af", price: 5299.99, originalPrice: 2299.99, stock: 0 },
    ],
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
    variants: [
      { id: "2-black", color: "Black", colorHex: "#1a1a1a", price: 2599, stock: 20 },
      { id: "2-white", color: "White", colorHex: "#f5f5f5", price: 2599, stock: 15 },
    ],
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
    variants: [
      { id: "3-silver", color: "Silver", colorHex: "#c0c0c0", price: 999.99, originalPrice: 450.50, stock: 25 },
      { id: "3-gold", color: "Gold", colorHex: "#d4af37", price: 1199.99, originalPrice: 550.50, stock: 10 },
    ],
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
    variants: [
      { id: "4-black", color: "Black", colorHex: "#1a1a1a", price: 1500, stock: 18 },
      { id: "4-red", color: "Red", colorHex: "#dc2626", price: 1500, stock: 5 },
    ],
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
    variants: [
      { id: "5-s-black", color: "Black", colorHex: "#1a1a1a", size: "Small", price: 2500, originalPrice: 1200.99, stock: 10 },
      { id: "5-m-black", color: "Black", colorHex: "#1a1a1a", size: "Medium", price: 3500, originalPrice: 1800.99, stock: 7 },
      { id: "5-l-black", color: "Black", colorHex: "#1a1a1a", size: "Large", price: 4500, originalPrice: 2400.99, stock: 3 },
      { id: "5-m-blue", color: "Blue", colorHex: "#1e40af", size: "Medium", price: 3700, originalPrice: 1900.99, stock: 4 },
    ],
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
    variants: [
      { id: "6-black", color: "Black", colorHex: "#1a1a1a", price: 3999.99, stock: 14 },
      { id: "6-white", color: "White", colorHex: "#f5f5f5", price: 3999.99, stock: 9 },
      { id: "6-green", color: "Green", colorHex: "#16a34a", price: 4199.99, stock: 0 },
    ],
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
    variants: [
      { id: "7-black", color: "Black", colorHex: "#1a1a1a", price: 1999.99, stock: 30 },
      { id: "7-rose", color: "Rose Gold", colorHex: "#b76e79", price: 2199.99, stock: 12 },
    ],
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
    variants: [
      { id: "8-10k", color: "Black", colorHex: "#1a1a1a", size: "10000mAh", price: 2499.99, stock: 22 },
      { id: "8-20k", color: "Black", colorHex: "#1a1a1a", size: "20000mAh", price: 3999.99, stock: 15 },
      { id: "8-30k", color: "Black", colorHex: "#1a1a1a", size: "30000mAh", price: 5499.99, stock: 6 },
    ],
  },
];
