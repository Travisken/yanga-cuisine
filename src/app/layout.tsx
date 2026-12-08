import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { preconnect } from "react-dom";
import "./globals.css";
import { getSettings } from "@/services/content";
import { siteUrl } from "@/lib/site-url";
import { THEME_COLORS } from "@/lib/theme";
import { ThemeScript } from "@/components/theme/theme-script";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";

// Self-hosted: no request to Google Fonts, so text appears sooner on slow connections and the build works offline.
const outfit = localFont({
  src: "./fonts/outfit-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-outfit",
  display: "swap",
  adjustFontFallback: "Arial",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.seoTitle || `${s.businessName} | ${s.tagline}`;
  const description = s.seoDescription || s.description;
  const image = { url: "/brand/og.jpg", width: 1200, height: 630, alt: `${s.businessName}: ${s.tagline}` };
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s | ${s.businessName}` },
    description,
    applicationName: s.businessName,
    openGraph: { type: "website", locale: "en_NG", siteName: s.businessName, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    appleWebApp: { capable: true, title: s.businessName, statusBarStyle: "black-translucent" },
  };
}

export const viewport: Viewport = {
  themeColor: THEME_COLORS.dark,
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Cloudinary serves the photos uploaded from the admin: open that connection early.
  if (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) preconnect("https://res.cloudinary.com");
  return (
    <html lang="en-NG" className={outfit.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
