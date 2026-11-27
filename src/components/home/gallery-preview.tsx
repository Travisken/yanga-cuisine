import Link from "next/link";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import type { GalleryItem } from "@/types";

export function GalleryPreview({ items }: { items: GalleryItem[] }) {
  if (items.length < 3) return null;
  return (
    <section className="px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="gallery-heading">
      <div className="mx-auto max-w-[var(--container)]">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="gallery-heading" className="text-4xl font-bold tracking-tight md:text-5xl">From our kitchen</h2>
          <Link href="/gallery" className="font-semibold underline underline-offset-4 hover:text-accent-text">View the gallery</Link>
        </div>
        <GalleryGrid items={items.slice(0, 6)} />
      </div>
    </section>
  );
}
