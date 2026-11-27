import { lowestPrice } from "@/lib/product";
import type { Category, Product, SiteSettings } from "@/types";

/** Restaurant details come only from settings. Blank values are left out, never guessed. */
export function restaurantJsonLd(s: SiteSettings, base: string): Record<string, unknown> {
  const sameAs = [s.instagramUrl, s.facebookUrl, s.tiktokUrl].filter((u): u is string => Boolean(u));
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: s.businessName,
    description: s.description,
    url: base,
    image: `${base}/brand/hero-plate.jpg`,
    hasMenu: `${base}/menu`,
    ...(s.phone && { telephone: s.phone }),
    ...(s.address && { address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "NG" } }),
    ...(sameAs.length > 0 && { sameAs }),
  };
}

/** Prices are included only for items the owner has confirmed (not flagged unverified). */
export function menuJsonLd(categories: Category[], products: Product[], base: string): Record<string, unknown> {
  const sections = categories
    .filter((c) => c.isActive)
    .map((c) => {
      const items = products
        .filter((p) => p.isActive && p.categoryId === c.id)
        .map((p) => {
          const price = lowestPrice(p);
          return {
            "@type": "MenuItem",
            name: p.name,
            ...((p.description || p.shortDescription) && { description: p.description ?? p.shortDescription }),
            ...(price !== null && !p.unverified && { offers: { "@type": "Offer", price, priceCurrency: "NGN" } }),
          };
        });
      return items.length ? { "@type": "MenuSection", name: c.name, hasMenuItem: items } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return { "@context": "https://schema.org", "@type": "Menu", url: `${base}/menu`, hasMenuSection: sections };
}
