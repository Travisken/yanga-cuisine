"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import { LightboxLazy } from "./lightbox-lazy";
import type { GalleryItem } from "@/types";
import { cn } from "@/lib/utils";

const span: Record<GalleryItem["shape"], string> = {
  landscape: "col-span-2 row-span-1 md:row-span-2",
  portrait: "col-span-1 row-span-2",
  square: "col-span-2 row-span-2",
};

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);

  if (items.length === 0) {
    return <p className="rounded-sm border border-line p-10 text-center text-muted">Photos are on the way. Check back soon.</p>;
  }

  return (
    <>
      <ul className="grid auto-rows-[9rem] grid-cols-2 gap-3 md:auto-rows-[11rem] md:grid-cols-4 md:gap-4">
        {items.map((item, i) => (
          <li key={item.id} className={cn(span[item.shape], "min-h-0")}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Open ${item.type}: ${item.alt}`}
              className="group relative block size-full overflow-hidden rounded-sm border border-line"
            >
              <Image
                src={item.type === "video" ? (item.poster ?? item.src) : item.src}
                alt={item.alt}
                fill
                sizes="(min-width:768px) 40vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {item.type === "video" && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Play className="size-10 fill-white text-white" aria-hidden />
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {index !== null && <LightboxLazy items={items} index={index} onIndexChange={setIndex} />}
    </>
  );
}
