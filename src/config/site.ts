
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
  facebookUrl: "",
  tiktokUrl: "",

  address: "Ebis Road, Biogbolo, Yenagoa, Bayelsa State",
  mapsUrl: "https://maps.app.goo.gl/2J8ENUiFiCGgZisx7",
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3975.011712551872!2d6.324932175040096!3d4.937683595038407!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x106a03001fe08f8d%3A0x2776b44cafb967d2!2sYanga%20Cuisine!5e0!3m2!1sen!2sng!4v1796075904498!5m2!1sen!2sng",

  openingHours: [
    { label: "Monday to Saturday", hours: "10:00 AM to 8:00 PM" },
    { label: "Sunday", hours: "1:00 PM to 8:00 PM" },
  ],

  deliveryInfo: "Delivery listed for Yenagoa and Amassoma.",
};
