"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/types";
import { optimizedVideoUrl } from "@/lib/media";

interface LightboxProps {
  items: GalleryItem[];
  /** Index of the open item, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/** Full-screen viewer. Loaded on demand (see lightbox-lazy.tsx) so the dialog code is not part of the page load. */
export function Lightbox({ items, index, onIndexChange }: LightboxProps) {
  const current = index !== null ? items[index] : null;
  const go = (d: number) => onIndexChange(index === null ? null : (index + d + items.length) % items.length);

  return (
    <Dialog.Root open={current !== null} onOpenChange={(o) => !o && onIndexChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-black/90" />
        <Dialog.Content
          data-theme="dark"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          className="dialog-content fixed inset-0 z-50 flex flex-col items-center justify-center p-4 text-ink md:p-10"
        >
          <Dialog.Title className="sr-only">{current?.alt ?? "Gallery"}</Dialog.Title>
          <Dialog.Description className="sr-only">Use the arrow buttons or keys to browse. Escape closes.</Dialog.Description>
          {current && (
            <figure className="flex max-h-full w-full max-w-5xl flex-col items-center gap-3">
              {current.type === "video" ? (
                <video src={optimizedVideoUrl(current.src)} poster={current.poster} controls autoPlay playsInline preload="metadata" className="max-h-[78vh] w-full rounded-sm" />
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
  );
}
