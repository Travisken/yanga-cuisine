"use client";

import Image from "next/image";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import type { GalleryItem } from "@/types";
import { cn } from "@/lib/utils";

const span: Record<GalleryItem["shape"], string> = {
  landscape: "col-span-2 row-span-1 md:row-span-2",
  portrait: "col-span-1 row-span-2",
  square: "col-span-2 row-span-2",
};

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const current = index !== null ? items[index] : null;
  const go = (d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length));

  if (items.length === 0) {
    return <p className="rounded-md border border-line p-10 text-center text-muted">Photos are on the way. Check back soon.</p>;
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
              className="group relative block size-full overflow-hidden rounded-md border border-line"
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

      <Dialog.Root open={current !== null} onOpenChange={(o) => !o && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-black/90" />
          <Dialog.Content
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
            className="dialog-content fixed inset-0 z-50 flex flex-col items-center justify-center p-4 md:p-10"
          >
            <Dialog.Title className="sr-only">{current?.alt ?? "Gallery"}</Dialog.Title>
            <Dialog.Description className="sr-only">Use the arrow buttons or keys to browse. Escape closes.</Dialog.Description>
            {current && (
              <figure className="flex max-h-full w-full max-w-5xl flex-col items-center gap-3">
                {current.type === "video" ? (
                  <video src={current.src} poster={current.poster} controls autoPlay className="max-h-[78vh] w-full rounded-md" />
                ) : (
                  <div className="relative h-[74vh] w-full">
                    <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
                  </div>
                )}
                {current.caption && <figcaption className="text-sm text-muted">{current.caption}</figcaption>}
              </figure>
            )}
            <Dialog.Close aria-label="Close" className="absolute right-4 top-4 rounded-full bg-main/80 p-2.5">
              <X className="size-5" />
            </Dialog.Close>
            {items.length > 1 && (
              <>
                <button type="button" aria-label="Previous" onClick={() => go(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-main/80 p-2.5">
                  <ChevronLeft className="size-6" />
                </button>
                <button type="button" aria-label="Next" onClick={() => go(1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-main/80 p-2.5">
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
