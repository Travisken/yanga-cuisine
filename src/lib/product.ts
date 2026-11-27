import type { Availability, Product } from "@/types";
import { formatNaira } from "./utils";

export const availabilityLabel: Record<Availability, { text: string; tone: string }> = {
  available: { text: "Available", tone: "bg-success" },
  limited: { text: "Limited", tone: "bg-warning" },
  pre_order: { text: "Pre-order", tone: "bg-warning" },
  seasonal: { text: "Seasonal", tone: "bg-warning" },
  sold_out: { text: "Sold out", tone: "bg-error" },
  temporarily_unavailable: { text: "Unavailable", tone: "bg-error" },
};

export const isOrderable = (a: Availability) => a !== "sold_out" && a !== "temporarily_unavailable";

export function orderableVariations(p: Product) {
  return (p.variations ?? []).filter((v) => isOrderable(v.availability));
}

export function canOrder(p: Product): boolean {
  if (!isOrderable(p.availability)) return false;
  if (p.variations?.length) return orderableVariations(p).length > 0;
  return p.price !== null;
}

export function lowestPrice(p: Product): number | null {
  if (p.variations?.length) return Math.min(...p.variations.map((v) => v.price));
  return p.price;
}

export function priceLabel(p: Product): string {
  const price = lowestPrice(p);
  if (price === null) return "Ask for price";
  const from = p.priceFrom || (p.variations?.length ?? 0) > 1;
  return `${from ? "from " : ""}${formatNaira(price)}`;
}
