export type Availability =
  | "available"
  | "sold_out"
  | "temporarily_unavailable"
  | "limited"
  | "pre_order"
  | "seasonal";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
  displayOrder: number;
}

export interface Variation {
  name: string;
  /** Naira. */
  price: number;
  description?: string;
  availability: Availability;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  categoryId: string;
  /** Naira. null means the price has not been confirmed yet. */
  price: number | null;
  /** True when price is the low end of a range whose sizes are not yet confirmed. */
  priceFrom?: boolean;
  imageUrl?: string;
  imageAlt?: string;
  variations?: Variation[];
  availability: Availability;
  isBestSeller: boolean;
  isActive: boolean;
  displayOrder: number;
  /** True while the item comes from unverified seed data. */
  unverified?: boolean;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  description: string;
  whatsappNumber: string;
  phone: string;
  instagramUrl: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  address: string;
  mapsUrl?: string;
  mapEmbedUrl: string;
  openingHours: { label: string; hours: string }[];
  deliveryInfo: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface HomepageContent {
  heroHeadline: string;
  heroDescription: string;
  heroPrimaryLabel: string;
  heroSecondaryLabel: string;
  heroImageUrl: string;
  heroImageAlt: string;
  introHeading: string;
  introBody: string;
  introImageUrl: string;
  promoActive: boolean;
  promoHeading: string;
  promoDescription: string;
  promoCtaLabel: string;
  promoCtaHref: string;
  promoImageUrl: string;
}

export interface GalleryItem {
  id: string;
  type: "image" | "video";
  src: string;
  alt: string;
  caption?: string;
  /** Editorial grid footprint. */
  shape: "landscape" | "portrait" | "square";
  poster?: string;
}

export interface AdminGalleryItem extends GalleryItem {
  isActive: boolean;
  displayOrder: number;
}

export interface Testimonial {
  id: string;
  name: string;
  text: string;
  /** 0 means no rating is shown. */
  rating: number;
  photoUrl?: string;
  /** The customer agreed to have their name shown. */
  nameApproved: boolean;
  isActive: boolean;
  displayOrder: number;
}

export type AnnouncementType = "event" | "tickets" | "sale" | "news";
export type AnnouncementCtaMode = "none" | "link" | "whatsapp";

/** A banner the admin manages: shown in the slim bar at the top of the site and/or in "What's on" on the homepage. */
export interface Announcement {
  id: string;
  type: AnnouncementType;
  title: string;
  message: string;
  ctaMode: AnnouncementCtaMode;
  ctaLabel: string;
  /** Page like /menu or a full https link. Used when ctaMode is "link". */
  ctaHref: string;
  imageUrl: string;
  /** ISO date-time of the event itself, if it is one. */
  eventAt: string | null;
  venue: string;
  /** Short note such as "₦5,000 per ticket" or "20% off all rice". */
  priceNote: string;
  /** Optional window in which the banner is visible (ISO). */
  startsAt: string | null;
  endsAt: string | null;
  showInBar: boolean;
  showOnHome: boolean;
  isActive: boolean;
  displayOrder: number;
  /** Last-updated time in ms. Changing it makes a dismissed bar show again. */
  rev: number;
}
