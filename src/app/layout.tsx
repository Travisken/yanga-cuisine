import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/services/content";
import { siteUrl } from "@/lib/site-url";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.seoTitle || `${s.businessName} | ${s.tagline}`;
  const description = s.seoDescription || s.description;
  const image = { url: "/brand/hero-plate.jpg", width: 795, height: 770, alt: `Food from ${s.businessName}` };
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s | ${s.businessName}` },
    description,
    openGraph: { type: "website", locale: "en_NG", siteName: s.businessName, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export const viewport: Viewport = { themeColor: "#1e0404" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>{children}</body>
    </html>
  );
}
