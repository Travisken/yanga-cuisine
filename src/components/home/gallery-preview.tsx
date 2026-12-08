"use client";

import Link from "next/link";
import { useState } from "react";
import { GalleryMarquee } from "@/components/gallery/gallery-marquee";
import { LightboxLazy } from "@/components/gallery/lightbox-lazy";
import type { GalleryItem } from "@/types";

export function GalleryPreview({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  if (items.length < 3) return null;

  return (
    <section className="cv-auto overflow-hidden py-[var(--section-y)]" aria-labelledby="gallery-heading">
      <div className="mx-auto mb-10 flex max-w-[var(--container)] flex-col gap-3 px-[var(--page-pad)] md:flex-row md:items-end md:justify-between">
        <h2 id="gallery-heading" className="text-4xl font-bold tracking-tight md:text-5xl">From our kitchen</h2>
        <Link href="/gallery" className="font-semibold underline underline-offset-4 hover:text-accent-text">
          View the gallery
        </Link>
      </div>
      <GalleryMarquee items={items} onSelect={setIndex} />
      {index !== null && <LightboxLazy items={items} index={index} onIndexChange={setIndex} />}
    </section>
  );
}
