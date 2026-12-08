import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ImagePlaceholder } from "@/components/products/image-placeholder";
import type { Category } from "@/types";

interface WhatWeServeProps {
  categories: { category: Category; count: number }[];
  dishCount: number;
}

/** Built from the live menu, so it is always accurate and updates when the admin changes categories. */
export function WhatWeServe({ categories, dishCount }: WhatWeServeProps) {
  if (categories.length === 0) return null;
  return (
    <section className="cv-auto px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="serve-heading">
      <div className="mx-auto max-w-[var(--container)]">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-accent-text">From our kitchen</p>
            <h2 id="serve-heading" className="text-4xl font-bold tracking-tight md:text-6xl">What we serve</h2>
          </div>
          <p className="max-w-sm text-muted">
            {dishCount} dishes across {categories.length} {categories.length === 1 ? "category" : "categories"}. Pick a lane and see what is on.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {categories.map(({ category: c, count }) => (
            <li key={c.id}>
              <Link href={`/menu?category=${c.slug}`} className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-md border border-line bg-alt">
                {c.imageUrl ? (
                  <Image src={c.imageUrl} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105"><ImagePlaceholder className="size-full [&>span]:hidden" /></div>
                )}
                <span data-theme="dark" className="relative bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-16 text-ink">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-xl font-bold leading-tight tracking-tight md:text-2xl">{c.name}</span>
                    <ArrowUpRight className="mt-1 size-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  </span>
                  <span className="mt-1 block text-sm text-muted">{count} {count === 1 ? "dish" : "dishes"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
