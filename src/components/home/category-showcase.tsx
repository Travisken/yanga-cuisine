import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";
import { ImagePlaceholder } from "@/components/products/image-placeholder";
import { cn } from "@/lib/utils";

export function CategoryShowcase({ categories }: { categories: Category[] }) {
  const items = categories.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
  if (items.length === 0) return null;

  return (
    <section className="bg-alt px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="categories-heading">
      <div className="mx-auto max-w-[var(--container)]">
        <h2 id="categories-heading" className="mb-10 text-4xl font-bold tracking-tight md:text-5xl">
          Pick your plate
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:auto-rows-[11rem] lg:grid-cols-4">
          {items.map((c, i) => (
            <Link
              key={c.id}
              href={`/menu?category=${c.slug}`}
              className={cn(
                "group relative flex min-h-36 items-end overflow-hidden rounded-sm border border-line",
                i === 0 && "lg:col-span-2 lg:row-span-2",
              )}
            >
              {c.imageUrl ? (
                <Image
                  src={c.imageUrl}
                  alt=""
                  fill
                  sizes="(min-width:1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <ImagePlaceholder className="absolute inset-0 transition-transform duration-500 group-hover:scale-105" />
              )}
              <span
                className={cn(
                  "relative z-10 m-4 font-bold leading-none tracking-tight",
                  i === 0 ? "text-4xl md:text-6xl" : "text-xl md:text-2xl",
                )}
              >
                {c.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
