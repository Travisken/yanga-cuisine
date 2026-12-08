import Link from "next/link";
import type { Product } from "@/types";
import { ProductCard } from "@/components/products/product-card";

export function BestSellers({ products, whatsappNumber }: { products: Product[]; whatsappNumber: string }) {
  const items = products
    .filter((p) => p.isActive && p.isBestSeller)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  if (items.length === 0) return null;

  return (
    <section className="cv-auto px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="favourites-heading">
      <div className="mx-auto max-w-[var(--container)]">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="favourites-heading" className="text-4xl font-bold tracking-tight md:text-5xl">
            Our customer favourites
          </h2>
          <p className="max-w-sm text-muted">The dishes people come back for. Tap order and we pick it up on WhatsApp.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} whatsappNumber={whatsappNumber} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/menu"
            className="inline-block rounded-sm bg-inverse px-6 py-3.5 font-semibold text-on-inverse transition-colors hover:bg-accent hover:text-white"
          >
            View full menu
          </Link>
        </div>
      </div>
    </section>
  );
}
