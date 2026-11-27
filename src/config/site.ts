import type { SiteSettings } from "@/types";

/**
 * Fallback settings used until Firestore is connected (Phase 3).
 * Address, hours and delivery come from a third-party listing and are UNVERIFIED.
 * Blank values are hidden in the UI rather than invented.
 */
export const defaultSettings: SiteSettings = {
  businessName: "Yanga Cuisine",
  tagline: "Your Best Food Plug",
  description:
    "Rice, pasta, soups, burgers and more, made fresh in Yenagoa. Order on WhatsApp and we will confirm availability and delivery.",
  whatsappNumber: "",
  phone: "",
  instagramUrl: "",
  address: "Ebis Road, Biogbolo, Yenagoa, Bayelsa State",
  openingHours: [
    { label: "Monday to Saturday", hours: "10:00 AM to 8:00 PM" },
    { label: "Sunday", hours: "1:00 PM to 8:00 PM" },
  ],
  deliveryInfo: "Delivery listed for Yenagoa and Amassoma.",
};
