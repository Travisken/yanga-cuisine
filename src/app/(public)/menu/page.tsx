import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { menuJsonLd } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site-url";
import { MenuBrowser } from "@/components/menu/menu-browser";
import { getCategories, getProducts, getSettings } from "@/services/content";

export const metadata: Metadata = {
  title: "Menu",
  description: "Browse Yanga Cuisine's rice dishes, pasta, soups, burgers, snacks and drinks, then order on WhatsApp.",
  alternates: { canonical: "/menu" },
};

async function Browser({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  return (
    <MenuBrowser
      categories={categories}
      products={products}
      whatsappNumber={settings.whatsappNumber}
      initialCategory={category ?? "all"}
    />
  );
}

async function MenuStructuredData() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return <JsonLd data={menuJsonLd(categories, products, siteUrl())} />;
}

function BrowserSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading menu" className="space-y-6">
      <div className="h-24 animate-pulse rounded-md bg-surface" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-md bg-surface" />
        ))}
      </div>
    </div>
  );
}

export default function MenuPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  return (
    <div className="contour-bg px-[var(--page-pad)] pb-[var(--section-y)] pt-28 md:pt-36">
      <div className="mx-auto max-w-[var(--container)]">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span aria-hidden className="mx-2">/</span>
          <span aria-current="page" className="text-ink">Menu</span>
        </nav>
        <h1 className="display max-w-3xl">The menu</h1>
        <p className="mt-5 max-w-lg text-lg text-muted">
          Pick a dish, choose how many, and send the order on WhatsApp. We confirm availability and delivery with you.
        </p>
        <Suspense fallback={null}>
          <MenuStructuredData />
        </Suspense>
        <div className="mt-10">
          <Suspense fallback={<BrowserSkeleton />}>
            <Browser searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
