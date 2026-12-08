
"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import type { GalleryItem } from "@/types";
import { cn } from "@/lib/utils";

const cardSizes = [
  "w-64 h-44 md:w-80 md:h-56",
  "w-48 h-56 md:w-60 md:h-72",
  "w-64 h-36 md:w-80 md:h-44",
  "w-48 h-44 md:w-60 md:h-56",
  "w-64 h-56 md:w-80 md:h-72",
  "w-48 h-36 md:w-60 md:h-44",
];

function GalleryCard({
  item,
  size,
  onClick,
}: {
  item: GalleryItem;
  size: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${item.type}: ${item.alt}`}
      className={cn(
        "group relative shrink-0 overflow-hidden rounded-sm border border-line",
        size
      )}
    >
      <Image
        src={item.type === "video" ? item.poster ?? item.src : item.src}
        alt={item.alt}
        fill
        sizes="(min-width: 768px) 320px, 256px"
        className="object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {item.type === "video" && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
          <span className="flex size-12 items-center justify-center rounded-full bg-white/90 text-black">
            <Play className="size-5 fill-current" />
          </span>
        </span>
      )}

      <span className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}

export function GalleryMarquee({
  items,
  onSelect,
}: {
  items: GalleryItem[];
  onSelect: (index: number) => void;
}) {
  if (!items.length) return null;

  const repeatedItems = [...items, ...items];

  return (
    <div className="gallery-marquee relative overflow-hidden">
      <div className="gallery-track flex w-max items-center gap-3 md:gap-4">
        {repeatedItems.map((item, i) => (
          <GalleryCard
            key={`${item.id}-${i}`}
            item={item}
            size={cardSizes[i % items.length % cardSizes.length]}
            onClick={() => onSelect(i % items.length)}
          />
        ))}
      </div>
    </div>
  );
}
