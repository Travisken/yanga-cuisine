import type { Category, Product } from "@/types";

/*
  PROVISIONAL SEED DATA. Replace with Firestore in Phase 3.
  Rice prices: Yanga Cuisine's own Instagram menu slide.
  Other items: third-party listing, unverified.
  Best-seller flags are placeholders for the owner to choose in the admin.
*/
export const categories: Category[] = [
  { id: "rice", name: "Rice", slug: "rice", description: "Freshly prepared rice meals", isActive: true, displayOrder: 1 },
  { id: "pasta", name: "Noodles & Pasta", slug: "noodles-pasta", description: "Delicious pasta dishes", isActive: true, displayOrder: 2 },
  { id: "soups", name: "Swallow & Soups", slug: "soups", description: "Traditional Nigerian soups", isActive: true, displayOrder: 3 },
  { id: "yam", name: "Yam", slug: "yam", description: "Delicious yam meals", isActive: true, displayOrder: 4 },
  { id: "snacks", name: "Snacks", slug: "snacks", description: "Freshly prepared snacks", isActive: true, displayOrder: 5 },
  { id: "burgers", name: "Burgers", slug: "burgers", description: "Fresh and juicy burgers", isActive: true, displayOrder: 6 },
  { id: "drinks", name: "Drinks", slug: "drinks", description: "Refreshing drinks and cocktails", isActive: true, displayOrder: 7 },
];

interface Seed {
  name: string;
  categoryId: string;
  price: number | null;
  from?: boolean;
  best?: boolean;
  description?: string;
  imageAlt?: string;
}

const upTo = (max: number) => ` Price depends on size, up to ₦${max.toLocaleString("en-NG")}.`;

const rows: Seed[] = [
  // Rice
  { name: "Jollof Rice", categoryId: "rice", price: 3500, best: true, description: "A delicious Nigerian favourite, prepared with rich tomato and pepper flavours.", imageAlt: "Nigerian jollof rice" },
  { name: "Special Fried Rice", categoryId: "rice", price: 4500, best: true, description: "Special fried rice with diced hot dogs and diced prawns.", imageAlt: "Special fried rice with prawns" },
  { name: "Native Rice", categoryId: "rice", price: 4000, description: "A delicious traditional Nigerian native rice dish.", imageAlt: "Nigerian native rice" },
  { name: "Nigeria Fried Rice", categoryId: "rice", price: 4500, description: "Freshly prepared fried rice.", imageAlt: "Nigerian vegetable fried rice" },
  { name: "Coconut Rice", categoryId: "rice", price: 4000 },
  { name: "Peppered Rice", categoryId: "rice", price: 4000 },
  { name: "Asun Rice", categoryId: "rice", price: 5000, best: true },
  { name: "Forest Rice", categoryId: "rice", price: 4500 },
  { name: "Chinese Fried Rice", categoryId: "rice", price: 6000 },
  { name: "Boiled Rice (White Rice)", categoryId: "rice", price: 2000, description: "Perfectly cooked, light and fluffy white rice.", imageAlt: "Plate of boiled white rice" },
  { name: "Suya Rice", categoryId: "rice", price: 5000 },
  // Pasta
  { name: "Asun Pasta", categoryId: "pasta", price: 5000, best: true, description: "Delicious pasta served with spicy Asun flavours.", imageAlt: "Plate of spicy Nigerian Asun pasta" },
  { name: "Jollof Pasta", categoryId: "pasta", price: 3600, description: "Enjoy delicious Jollof Pasta, bursting with rich, smoky flavours.", imageAlt: "Nigerian jollof pasta" },
  // Soups
  { name: "Egusi Soup", categoryId: "soups", price: 5500, description: "Enjoy our rich and delicious Nigerian Egusi Soup.", imageAlt: "Nigerian egusi soup" },
  { name: "Afang Soup", categoryId: "soups", price: 6000, description: "Enjoy our rich Afang Soup made with fresh vegetables.", imageAlt: "Nigerian afang vegetable soup" },
  // Yam
  { name: "Boiled White Yam", categoryId: "yam", price: 2500, description: "Enjoy boiled white yam with a sauce of your choice.", imageAlt: "Boiled white yam with sauce" },
  // Snacks
  { name: "Meat Pie", categoryId: "snacks", price: 1500, description: "Enjoy our delicious meat pie.", imageAlt: "Golden Nigerian meat pie" },
  // Burgers
  { name: "Burger Platter", categoryId: "burgers", price: 12500, from: true, description: "A juicy burger made with seasoned beef patty, fresh lettuce, tomatoes, onions, cheese and your favourite sauce, served in a soft toasted bun." + upTo(48500), imageAlt: "Burger platter with beef burgers" },
  { name: "Slider Platter", categoryId: "burgers", price: 15500, from: true, description: "A platter of juicy mini burgers with seasoned beef patties, fresh vegetables, cheese and sauces." + upTo(30500), imageAlt: "Mini burger slider platter" },
  { name: "Mini Burger", categoryId: "burgers", price: 2500, from: true, description: "Enjoy our delicious burgers, freshly made, juicy and packed with flavour." + upTo(3500), imageAlt: "Fresh mini beef burger" },
  { name: "Big Burger", categoryId: "burgers", price: 6000, from: true, description: "Enjoy our delicious burgers, freshly made, juicy and packed with flavour." + upTo(8000), imageAlt: "Large juicy beef burger" },
  // Drinks (the ₦4,800 is from the JSON listing, unverified)
  { name: "Mojito Classic", categoryId: "drinks", price: 4800, imageAlt: "Mojito cocktail" },
  { name: "Sex on the Beach", categoryId: "drinks", price: 4800, imageAlt: "Sex on the Beach cocktail" },
  { name: "Cosmopolitan", categoryId: "drinks", price: 4800, imageAlt: "Cosmopolitan cocktail" },
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const products: Product[] = rows.map((r, i) => ({
  id: slugify(r.name),
  name: r.name,
  slug: slugify(r.name),
  description: r.description,
  categoryId: r.categoryId,
  price: r.price,
  priceFrom: r.from,
  imageAlt: r.imageAlt,
  availability: "available",
  isBestSeller: Boolean(r.best),
  isActive: true,
  displayOrder: i,
  unverified: true,
}));