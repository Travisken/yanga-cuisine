import type { Category } from "@/types";

interface CategorySectionProps {
  /** Position in the full category list, so numbers stay stable while filtering. */
  number: number;
  category: Category;
  count: number;
  children: React.ReactNode;
}

/** One menu category as its own panel: number, name, short note, dish count, then the dishes. */
export function CategorySection({ number, category, count, children }: CategorySectionProps) {
  const headingId = `cat-${category.slug}`;
  return (
    <section
      id={headingId}
      aria-labelledby={`${headingId}-title`}
      className="scroll-mt-44 rounded-md border border-line bg-alt/60 p-5 sm:p-8"
    >
      <header className="mb-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line pb-5 sm:mb-4">
        <div className="flex items-end gap-4 sm:gap-5">
          <span
            aria-hidden
            className="text-5xl font-extrabold leading-[0.85] text-transparent sm:text-6xl"
            style={{ WebkitTextStroke: "1.5px color-mix(in srgb, var(--text-main) 35%, transparent)" }}
          >
            {String(number).padStart(2, "0")}
          </span>
          <div>
            <h2 id={`${headingId}-title`} className="text-3xl font-bold leading-none tracking-tight sm:text-4xl">
              {category.name}
            </h2>
            {category.description && <p className="mt-2 max-w-md text-sm text-muted">{category.description}</p>}
          </div>
        </div>
        <p className="text-sm text-muted">
          {count} {count === 1 ? "dish" : "dishes"}
        </p>
      </header>
      {children}
    </section>
  );
}