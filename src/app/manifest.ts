import type { MetadataRoute } from "next";
import { getSettings } from "@/services/content";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings();
  return {
    name: s.businessName,
    short_name: "Yanga",
    description: s.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1e0404",
    theme_color: "#1e0404",
    lang: "en-NG",
    categories: ["food", "restaurants"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Menu", url: "/menu" },
      { name: "Contact", url: "/contact" },
    ],
  };
}
