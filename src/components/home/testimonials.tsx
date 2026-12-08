"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Testimonial } from "@/types";

export function Testimonials({ items }: { items: Testimonial[] }) {
  const track = useRef<HTMLUListElement>(null);
  if (items.length === 0) return null;

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 380), behavior: "smooth" });
  };

  return (
    <section className="bg-alt px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="reviews-heading">
      <div className="mx-auto max-w-[var(--container)]">
        <div className="mb-10 flex items-end justify-between gap-4">
          <h2 id="reviews-heading" className="text-4xl font-bold tracking-tight md:text-5xl">What customers say</h2>
          {items.length > 1 && (
            <div className="flex gap-2">
              <button type="button" aria-label="Previous reviews" onClick={() => scroll(-1)} className="rounded-full border border-line p-2.5 hover:bg-inverse hover:text-on-inverse"><ChevronLeft className="size-5" /></button>
              <button type="button" aria-label="Next reviews" onClick={() => scroll(1)} className="rounded-full border border-line p-2.5 hover:bg-inverse hover:text-on-inverse"><ChevronRight className="size-5" /></button>
            </div>
          )}
        </div>
        <ul ref={track} className="no-scrollbar -mx-[var(--page-pad)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--page-pad)] pb-2">
          {items.map((t) => (
            <li key={t.id} className="w-[min(82vw,22rem)] shrink-0 snap-start">
              <figure className="flex h-full flex-col gap-4 rounded-sm border border-line bg-surface p-6">
                {t.rating > 0 && (
                  <p className="flex gap-0.5 text-warning" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }, (_, i) => <Star key={i} className="size-4 fill-current" aria-hidden />)}
                  </p>
                )}
                <blockquote className="flex-1 text-lg leading-snug">“{t.text}”</blockquote>
                <figcaption className="flex items-center gap-3 text-sm text-muted">
                  {t.photoUrl && <span className="relative size-9 overflow-hidden rounded-full"><Image src={t.photoUrl} alt="" fill sizes="36px" className="object-cover" /></span>}
                  {t.nameApproved && t.name ? t.name : "Customer"}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
