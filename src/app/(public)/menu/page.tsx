import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, menuJsonLd } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site-url";
import { MenuBrowser } from "@/components/menu/menu-browser";
import { getCategories, getProducts, getSettings } from "@/services/content";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Browse Yanga Cuisine's rice dishes, pasta, soups, burgers, snacks and drinks, then order on WhatsApp.",
  alternates: { canonical: "/menu" },
};

async function Browser({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; item?: string }>;
}) {
  const { category, item } = await searchParams;

  const [settings, categories, products] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts(),
  ]);

  console.log("========== MENU DIAGNOSTICS ==========");

  console.log(
    "ACTIVE CATEGORIES:",
    categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      isActive: c.isActive,
    })),
  );

  console.log(
    "ACTIVE PRODUCTS:",
    products.map((p) => ({
      id: p.id,
      name: p.name,
      categoryId: p.categoryId,
      isActive: p.isActive,
      displayOrder: p.displayOrder,
    })),
  );

  console.log(
    "CATEGORY MATCHES:",
    products.map((p) => ({
      product: p.name,
      matchingCategory:
        categories.find((c) => c.id === p.categoryId)?.name ??
        "NO MATCHING ACTIVE CATEGORY",
    })),
  );

  console.log("======================================");

  return (
    <MenuBrowser
      categories={categories}
      products={products}
      whatsappNumber={settings.whatsappNumber}
      initialCategory={category ?? "all"}
      initialItem={item ?? ""}
    />
  );
}

async function MenuStructuredData() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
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

export default function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; item?: string }>;
}) {
  return (
    <div className="contour-bg px-[var(--page-pad)] pb-[var(--section-y)] pt-28 md:pt-36">
      <div className="mx-auto max-w-[var(--container)]">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span aria-hidden className="mx-2">
            /
          </span>
          <span aria-current="page" className="text-ink">
            Menu
          </span>
        </nav>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-accent-text">
              Yanga Cuisine
            </p>
            <h1 className="display max-w-3xl">The menu</h1>
          </div>
          <p className="max-w-sm text-muted md:pb-2">
            Pick a dish, choose how many, and send the order on WhatsApp. We
            confirm availability and delivery with you.
          </p>
        </div>
        <JsonLd
          data={breadcrumbJsonLd(
            [
              { name: "Home", path: "/" },
              { name: "Menu", path: "/menu" },
            ],
            siteUrl(),
          )}
        />
        <Suspense fallback={null}>
          <MenuStructuredData />
        </Suspense>
        <div className="mt-12">
          <Suspense fallback={<BrowserSkeleton />}>
            <Browser searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
