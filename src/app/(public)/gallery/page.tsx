import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site-url";
import { getGallery } from "@/services/content";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos from Yanga Cuisine: the food, the kitchen and the people who order.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <div className="contour-bg px-[var(--page-pad)] pb-[var(--section-y)] pt-28 md:pt-36">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Gallery", path: "/gallery" }], siteUrl())} />
      <PageHeader title="Gallery" intro="A look at what comes out of the kitchen." />
      <div className="mx-auto mt-12 max-w-[var(--container)]">
        <GalleryGrid items={items} />
      </div>
    </div>
  );
}
