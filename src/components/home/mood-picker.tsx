"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { MotionRoot } from "@/components/motion/motion-root";
import { Sparkle } from "lucide-react";
import type { Category, Product } from "@/types";
import { ImagePlaceholder } from "@/components/products/image-placeholder";
import { availabilityLabel, canOrder, priceLabel } from "@/lib/product";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface MoodPickerProps {
  categories: Category[];
  products: Product[];
  whatsappNumber: string;
}

const ease = [0.22, 1, 0.36, 1] as const;

export function MoodPicker({ categories, products, whatsappNumber }: MoodPickerProps) {
  // Only categories that actually have something to show.
  const groups = useMemo(
    () =>
      categories
        .filter((c) => c.isActive)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((category) => ({
          category,
          items: products
            .filter((p) => p.isActive && p.categoryId === category.id)
            .sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || a.displayOrder - b.displayOrder),
        }))
        .filter((g) => g.items.length > 0),
    [categories, products],
  );

  const [categoryId, setCategoryId] = useState(groups[0]?.category.id ?? "");
  const [picked, setPicked] = useState<Record<string, string>>({});

  const group = groups.find((g) => g.category.id === categoryId) ?? groups[0];
  if (!group) return null;

  // Featured dish: the one chosen in this category, otherwise the first (best sellers come first).
  const product = group.items.find((p) => p.id === picked[group.category.id]) ?? group.items[0];
  const status = availabilityLabel[product.availability];
  const hasOptions = Boolean(product.variations?.length);
  const orderHref =
    canOrder(product) && !hasOptions
      ? buildWhatsAppUrl(whatsappNumber, buildOrderMessage([{ name: product.name, quantity: 1 }]))
      : null;
  const menuHref = `/menu?category=${group.category.slug}`;
  const price = priceLabel(product);
  const priceIsNumber = /₦/.test(price);
  const [priceLead, priceAmount] = price.startsWith("from ") ? ["from", price.slice(5)] : ["only", price];

  const button = "rounded-sm px-5 py-3 text-sm font-semibold transition-colors";

  return (
    <MotionRoot>
      <section className="cv-auto overflow-hidden bg-alt px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="mood-heading">
        <div className="mx-auto max-w-[var(--container)]">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 id="mood-heading" className="text-5xl font-extrabold uppercase leading-[0.92] tracking-tight md:text-7xl">
              What&rsquo;s the
              <br />
              mood?
            </h2>
            <p className="max-w-sm text-muted">Tell us what you are craving. Pick a lane and we will show you what Yanga Cuisine has for it.</p>
          </div>

          <div role="group" aria-label="Choose a category" className="no-scrollbar -mx-[var(--page-pad)] mt-8 flex gap-3 overflow-x-auto px-[var(--page-pad)] pb-2">
            {groups.map(({ category }) => {
              const active = category.id === group.category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryId(category.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-sm border-2 px-5 py-2.5 text-sm font-bold transition-colors",
                    active ? "border-ink bg-inverse text-on-inverse" : "border-ink/70 text-ink hover:bg-ink/10",
                  )}
                >
                  <Sparkle className="size-4 fill-current" aria-hidden />
                  {category.name}
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid items-center gap-10 md:grid-cols-[1fr_1fr] md:gap-6 lg:grid-cols-[1.1fr_1fr]">
            {/* Dish picture with sunburst and price sticker */}
            <div className="relative mx-auto grid aspect-square w-full max-w-[34rem] place-items-center">
              <div className="rays absolute inset-0" aria-hidden />
              <AnimatePresence mode="wait">
                <m.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, ease }}
                  className="relative aspect-square w-[78%]"
                >
                  <div className="relative size-full overflow-hidden rounded-full border-[10px] border-frame shadow-2xl shadow-black/50">
                    {product.imageUrl ? (
                      <Image src={product.imageUrl} alt={product.imageAlt ?? product.name} fill sizes="(min-width:768px) 28rem, 80vw" className="object-cover" />
                    ) : (
                      <ImagePlaceholder label={product.name} className="size-full" />
                    )}
                  </div>
                  <div
                    className="absolute -right-2 top-0 flex size-24 -rotate-12 flex-col items-center justify-center rounded-full bg-accent text-center text-white shadow-lg md:size-28"
                    aria-hidden={!priceIsNumber}
                  >
                    {priceIsNumber ? (
                      <>
                        <span className="text-[0.65rem] uppercase leading-none">{priceLead}</span>
                        <span className="text-lg font-extrabold leading-tight md:text-xl">{priceAmount}</span>
                      </>
                    ) : (
                      <span className="px-2 text-sm font-bold leading-tight">Ask for price</span>
                    )}
                  </div>
                </m.div>
              </AnimatePresence>
            </div>

            {/* Dish card */}
            <div className="rounded-sm bg-paper p-6 text-on-paper shadow-2xl shadow-black/40 md:p-8">
              <AnimatePresence mode="wait">
                <m.div
                  key={product.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease }}
                  aria-live="polite"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">
                    {group.category.name}
                    {product.isBestSeller && " · Best seller"}
                  </p>
                  <h3 className="mt-3 text-4xl font-extrabold uppercase leading-[0.95] tracking-tight md:text-5xl">{product.name}</h3>
                  <p className="mt-4 text-sm opacity-80">
                    {product.shortDescription ?? product.description ?? group.category.description ?? "Made fresh. Ask us on WhatsApp what is in it."}
                  </p>
                  <p className="mt-4 flex items-center gap-2 text-sm font-medium">
                    <span className={cn("size-2.5 rounded-full", status.tone)} aria-hidden />
                    {status.text}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {orderHref ? (
                      <a href={orderHref} target="_blank" rel="noopener noreferrer" className={cn(button, "bg-accent text-white hover:bg-brand")}>
                        Order on WhatsApp
                      </a>
                    ) : hasOptions && canOrder(product) ? (
                      <Link href={`/menu?item=${product.slug}`} className={cn(button, "bg-accent text-white hover:bg-brand")}>
                        Choose an option
                      </Link>
                    ) : (
                      <button type="button" disabled className={cn(button, "bg-brand/30 text-on-paper/60")} title={canOrder(product) ? "WhatsApp number not set yet" : "Not available to order"}>
                        Order on WhatsApp
                      </button>
                    )}
                    <Link href={menuHref} className={cn(button, "border border-on-paper/40 hover:bg-on-paper hover:text-paper")}>
                      See all {group.category.name.toLowerCase()}
                    </Link>
                  </div>
                </m.div>
              </AnimatePresence>

              {group.items.length > 1 && (
                <div className="mt-8 border-t border-on-paper/15 pt-5">
                  <p id="more-dishes" className="mb-3 text-xs font-semibold uppercase tracking-wide opacity-70">More in {group.category.name}</p>
                  <div role="group" aria-labelledby="more-dishes" className="flex flex-wrap gap-2">
                    {group.items.slice(0, 8).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={p.id === product.id}
                        onClick={() => setPicked((s) => ({ ...s, [group.category.id]: p.id }))}
                        className={cn(
                          "rounded-sm border px-3.5 py-1.5 text-sm font-medium transition-colors",
                          p.id === product.id ? "border-brand bg-brand text-on-brand" : "border-on-paper/30 hover:border-brand",
                        )}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </MotionRoot>
  );
}