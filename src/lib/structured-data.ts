import { lowestPrice } from "@/lib/product";
import type { Announcement, Category, Product, SiteSettings } from "@/types";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function to24h(text: string): string | null {
  const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(text);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === "pm") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2] ?? "00"}`;
}

/** Turns "Monday to Saturday" + "10:00 AM to 8:00 PM" into schema.org data. Anything it cannot read is skipped, never guessed. */
function openingHoursSpec(hours: SiteSettings["openingHours"]) {
  return hours.flatMap((h) => {
    const named = DAYS.map((d, i) => ({ d, i, at: h.label.toLowerCase().indexOf(d.toLowerCase()) })).filter((x) => x.at !== -1).sort((a, b) => a.at - b.at);
    const times = h.hours.split(/\s+(?:to|-|–)\s+/i).map(to24h);
    if (named.length === 0 || times.length !== 2 || !times[0] || !times[1]) return [];
    const range = /\bto\b|-|–/i.test(h.label) && named.length >= 2;
    const dayOfWeek = range
      ? DAYS.slice(named[0].i, named[named.length - 1].i + 1)
      : named.map((x) => x.d);
    return [{ "@type": "OpeningHoursSpecification", dayOfWeek, opens: times[0], closes: times[1] }];
  });
}

/** Restaurant details come only from settings. Blank values are left out, never guessed. */
export function restaurantJsonLd(s: SiteSettings, base: string): Record<string, unknown> {
  const sameAs = [s.instagramUrl, s.facebookUrl, s.tiktokUrl].filter((u): u is string => Boolean(u));
  const hours = openingHoursSpec(s.openingHours);
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${base}/#restaurant`,
    name: s.businessName,
    description: s.description,
    url: base,
    image: `${base}/brand/og.jpg`,
    logo: `${base}/icons/icon-512.png`,
    hasMenu: `${base}/menu`,
    servesCuisine: ["Nigerian", "Rice dishes", "Pasta", "Burgers"],
    acceptsReservations: false,
    ...(s.phone && { telephone: s.phone }),
    ...(s.mapsUrl && { hasMap: s.mapsUrl }),
    ...(s.address && {
      address: { "@type": "PostalAddress", streetAddress: s.address, addressRegion: "Bayelsa", addressCountry: "NG" },
      areaServed: "Yenagoa, Bayelsa State",
    }),
    ...(hours.length > 0 && { openingHoursSpecification: hours }),
    ...(sameAs.length > 0 && { sameAs }),
  };
}

export function websiteJsonLd(s: SiteSettings, base: string): Record<string, unknown> {
  return { "@context": "https://schema.org", "@type": "WebSite", "@id": `${base}/#website`, url: base, name: s.businessName, inLanguage: "en-NG" };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[], base: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: `${base}${t.path === "/" ? "" : t.path}` })),
  };
}

/** Event data for banners that have a date (events and tickets). Held at the business address unless a venue is given. */
export function eventsJsonLd(items: Announcement[], s: SiteSettings, base: string): Record<string, unknown> {
  const events = items
    .filter((a) => (a.type === "event" || a.type === "tickets") && a.eventAt)
    .map((a) => ({
      "@type": "Event",
      name: a.title,
      ...(a.message && { description: a.message }),
      startDate: a.eventAt,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: a.venue || s.businessName, address: { "@type": "PostalAddress", streetAddress: a.venue || s.address, addressCountry: "NG" } },
      organizer: { "@type": "Organization", name: s.businessName, url: base },
      ...(a.imageUrl && { image: [a.imageUrl] }),
    }));
  return { "@context": "https://schema.org", "@graph": events };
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
