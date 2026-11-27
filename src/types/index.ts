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
