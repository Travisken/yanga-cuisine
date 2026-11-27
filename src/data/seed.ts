import type { Category, Product } from "@/types";

/*
  PROVISIONAL SEED DATA. Replace with Firestore in Phase 3.
  Rice prices: Yanga Cuisine's own Instagram menu slide.
  Other items: third-party listing, unverified.
  Best-seller flags are placeholders for the owner to choose in the admin.
*/
export const categories: Category[] = [
  { id: "rice", name: "Rice", slug: "rice", isActive: true, displayOrder: 1 },
  { id: "pasta", name: "Noodles & Pasta", slug: "noodles-pasta", isActive: true, displayOrder: 2 },
  { id: "soups", name: "Soups", slug: "soups", isActive: true, displayOrder: 3 },
  { id: "yam", name: "Yam", slug: "yam", isActive: true, displayOrder: 4 },
  { id: "snacks", name: "Snacks", slug: "snacks", isActive: true, displayOrder: 5 },
  { id: "burgers", name: "Burgers", slug: "burgers", isActive: true, displayOrder: 6 },
  { id: "drinks", name: "Drinks", slug: "drinks", isActive: true, displayOrder: 7 },
];

type Seed = [name: string, categoryId: string, price: number | null, opts?: { from?: boolean; best?: boolean }];

const rows: Seed[] = [
  ["Jollof Rice", "rice", 3500, { best: true }],
  ["Special Fried Rice", "rice", 4500, { best: true }],
  ["Native Rice", "rice", 4000],
  ["Nigeria Fried Rice", "rice", 4500],
  ["Coconut Rice", "rice", 4000],
  ["Peppered Rice", "rice", 4000],
  ["Asun Rice", "rice", 5000, { best: true }],
  ["Forest Rice", "rice", 4500],
  ["Chinese Fried Rice", "rice", 6000],
  ["Boiled Rice (White Rice)", "rice", 2000],
  ["Suya Rice", "rice", 5000],
  ["Asun Pasta", "pasta", 5000, { best: true }],
  ["Jollof Pasta", "pasta", 3600],
  ["Egusi Soup", "soups", 5500],
  ["Afang Soup", "soups", 6000],
  ["Boiled White Yam", "yam", 2500],
  ["Meat Pie", "snacks", 1500],
  ["Burger Platter", "burgers", 12500, { from: true }],
  ["Slider Platter", "burgers", 15500, { from: true }],
  ["Mini Burger", "burgers", 2500, { from: true }],
  ["Big Burger", "burgers", 6000, { from: true }],
  ["Mojito Classic", "drinks", null],
  ["Sex on the Beach", "drinks", null],
  ["Cosmopolitan", "drinks", null],
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const products: Product[] = rows.map(([name, categoryId, price, opts], i) => ({
  id: slugify(name),
  name,
  slug: slugify(name),
  categoryId,
  price,
  priceFrom: opts?.from,
  availability: "available",
  isBestSeller: Boolean(opts?.best),
  isActive: true,
  displayOrder: i,
  unverified: true,
}));
