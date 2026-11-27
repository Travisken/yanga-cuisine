"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Search } from "lucide-react";

import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/products/product-card";
import { ProductModal } from "./product-modal";
import { isOrderable } from "@/lib/product";
import { cn } from "@/lib/utils";

interface MenuBrowserProps {
  categories: Category[];
  products: Product[];
  whatsappNumber: string;
  initialCategory: string;
}

export function MenuBrowser({
  categories,
  products,
  whatsappNumber,
  initialCategory,
}: MenuBrowserProps) {
  // --------------------------------------------------
  // Categories
  // --------------------------------------------------

  const cats = useMemo(
    () =>
      categories
        .filter((category) => category.isActive)
        .sort(
          (a, b) => a.displayOrder - b.displayOrder,
        ),
    [categories],
  );

  // --------------------------------------------------
  // State
  // --------------------------------------------------

  const [category, setCategory] = useState(
    cats.some((item) => item.slug === initialCategory)
      ? initialCategory
      : "all",
  );

  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [attached, setAttached] = useState(false);

  // This ref belongs to the actual sticky element.
  const stickyRef = useRef<HTMLDivElement>(null);

  // --------------------------------------------------
  // Header attachment detection
  // --------------------------------------------------

  const updateAttachment = useCallback(() => {
    const stickyElement = stickyRef.current;

    const header = document.querySelector<HTMLElement>(
      "[data-site-header]",
    );

    if (!stickyElement || !header) {
      setAttached(false);
      return;
    }

    const headerIsScrolled =
      header.dataset.scrolled === "true";

    if (!headerIsScrolled) {
      setAttached(false);
      return;
    }

    const headerBottom =
      header.getBoundingClientRect().bottom;

    const stickyTop =
      stickyElement.getBoundingClientRect().top;

    /*
     * The filters are attached only when their actual
     * sticky position aligns with the floating header.
     *
     * This avoids changing their appearance simply
     * because the page has started scrolling.
     */
    const isAligned =
      Math.abs(stickyTop - headerBottom) <= 4;

    setAttached(isAligned);
  }, []);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>(
      "[data-site-header]",
    );

    const stickyElement = stickyRef.current;

    if (!header || !stickyElement) return;

    // Initial measurement.
    updateAttachment();

    // Recheck while scrolling.
    window.addEventListener("scroll", updateAttachment, {
      passive: true,
    });

    // Recheck when the viewport changes.
    window.addEventListener("resize", updateAttachment);

    /*
     * The header changes height when it transitions
     * into its floating state. ResizeObserver detects
     * that transition even if scrolling has stopped.
     */
    const resizeObserver = new ResizeObserver(() => {
      updateAttachment();
    });

    resizeObserver.observe(header);
    resizeObserver.observe(stickyElement);

    return () => {
      window.removeEventListener("scroll", updateAttachment);
      window.removeEventListener("resize", updateAttachment);

      resizeObserver.disconnect();
    };
  }, [updateAttachment]);

  // --------------------------------------------------
  // Category selection
  // --------------------------------------------------

  function pickCategory(slug: string) {
    setCategory(slug);

    const url =
      slug === "all"
        ? "/menu"
        : `/menu?category=${slug}`;

    window.history.replaceState(null, "", url);
  }

  // --------------------------------------------------
  // Filtered products
  // --------------------------------------------------

  const groups = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return cats
      .filter(
        (item) =>
          category === "all" || item.slug === category,
      )
      .map((item) => ({
        category: item,

        items: products
          .filter(
            (product) =>
              product.isActive &&
              product.categoryId === item.id,
          )
          .filter(
            (product) =>
              !normalizedQuery ||
              product.name
                .toLowerCase()
                .includes(normalizedQuery),
          )
          .filter(
            (product) =>
              !availableOnly ||
              isOrderable(product.availability),
          )
          .sort(
            (a, b) => a.displayOrder - b.displayOrder,
          ),
      }))
      .filter((group) => group.items.length > 0);
  }, [
    cats,
    products,
    category,
    query,
    availableOnly,
  ]);

  // --------------------------------------------------
  // Clear filters
  // --------------------------------------------------

  function clearFilters() {
    setQuery("");
    setAvailableOnly(false);
    pickCategory("all");
  }

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    /*
     * IMPORTANT:
     *
     * The sticky filter and product groups must remain
     * inside this same parent.
     *
     * Do not put the sticky element inside a separate
     * wrapper that only contains the filter bar.
     */
    <div>
      {/* -------------------------------------------- */}
      {/* Sticky menu navigation                       */}
      {/* -------------------------------------------- */}

      <div
        ref={stickyRef}
        className="sticky top-[56px] z-30 -mx-[var(--page-pad)] md:top-[72px]"
      >
        <div
          className={cn(
            "mx-auto transition-all duration-300",
            attached
              ? [
                  "max-w-5xl",
                  "rounded-b-2xl",
                  "border border-t-0 border-line",
                  "bg-main/95",
                  "px-4 pb-4 pt-2",
                  "shadow-xl shadow-black/15",
                  "backdrop-blur-xl",
                  "md:px-5",
                ].join(" ")
              : [
                  "max-w-[var(--container)]",
                  "border-b border-line",
                  "bg-main/95",
                  "px-[var(--page-pad)] py-3",
                  "backdrop-blur",
                ].join(" "),
          )}
        >
          {/* Search and availability */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative md:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />

              <input
                type="search"
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                placeholder="Search the menu"
                aria-label="Search the menu"
                className="w-full rounded-sm border border-line bg-surface py-2.5 pl-9 pr-4 text-sm outline-none! transition-colors placeholder:text-muted focus:border-white"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(event) =>
                  setAvailableOnly(event.target.checked)
                }
                className="size-4 accent-[var(--brand-accent)]"
              />

              Available now only
            </label>
          </div>

          {/* Category navigation */}
          <div
            className={cn(
              "no-scrollbar flex gap-2 overflow-x-auto",
              attached
                ? "mt-3 border-t border-line/70 pt-3"
                : "mt-3",
            )}
          >
            {[{ slug: "all", name: "All" }, ...cats].map(
              (item) => (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={category === item.slug}
                  onClick={() => pickCategory(item.slug)}
                  className={cn(
                    "shrink-0 rounded-sm! border px-5 py-2 text-sm font-semibold transition-all duration-200",
                    category === item.slug
                      ? "border-none text-accent bg-white shadow-sm"
                      : "border-line bg-transparent text-ink/75 hover:border-white/50 hover:text-white",
                  )}
                >
                  {item.name}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* -------------------------------------------- */}
      {/* Product groups                               */}
      {/* -------------------------------------------- */}

      <div
        className="space-y-14 pt-10"
        aria-live="polite"
      >
        {groups.length === 0 ? (
          <div className="rounded-md border border-line p-10 text-center">
            <p className="text-xl font-semibold">
              Nothing matches your search
            </p>

            <p className="mt-2 text-muted">
              Try another word or clear the filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full bg-accent px-5 py-2.5 font-semibold text-white transition-colors hover:bg-ink"
            >
              Clear filters
            </button>
          </div>
        ) : (
          groups.map((group) => (
            <section
              key={group.category.id}
              aria-labelledby={`cat-${group.category.slug}`}
            >
              <h2
                id={`cat-${group.category.slug}`}
                className="mb-5 text-3xl font-bold tracking-tight"
              >
                {group.category.name}
              </h2>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {group.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    whatsappNumber={whatsappNumber}
                    onViewDetails={setSelected}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* -------------------------------------------- */}
      {/* Product modal                                */}
      {/* -------------------------------------------- */}

      <ProductModal
        product={selected}
        whatsappNumber={whatsappNumber}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}