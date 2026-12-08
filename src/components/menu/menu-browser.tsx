"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";

import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/products/product-card";
import { ProductRow } from "@/components/products/product-row";
import { CategorySection } from "./category-section";
import { LayoutToggle } from "./layout-toggle";
import dynamic from "next/dynamic";
import { useMenuLayout } from "./use-menu-layout";
import { isOrderable } from "@/lib/product";
import { cn } from "@/lib/utils";

// The dish dialog (and its ordering code) is fetched the first time a dish is opened.
const ProductModal = dynamic(() => import("./product-modal").then((m) => m.ProductModal), { ssr: false });

interface MenuBrowserProps {
  categories: Category[];
  products: Product[];
  whatsappNumber: string;
  initialCategory: string;
  /** Slug of a dish to open straight away (from /menu?item=slug). */
  initialItem?: string;
}

export function MenuBrowser({ categories, products, whatsappNumber, initialCategory, initialItem = "" }: MenuBrowserProps) {
  // --------------------------------------------------
  // Categories (and how many visible dishes each has)
  // --------------------------------------------------

  const cats = useMemo(
    () => categories.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    [categories],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) if (p.isActive) map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    return map;
  }, [products]);

  const totalDishes = useMemo(() => cats.reduce((sum, c) => sum + (counts.get(c.id) ?? 0), 0), [cats, counts]);

  // --------------------------------------------------
  // State
  // --------------------------------------------------

  const [category, setCategory] = useState(cats.some((c) => c.slug === initialCategory) ? initialCategory : "all");
  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [selected, setSelected] = useState<Product | null>(() => products.find((p) => p.slug === initialItem && p.isActive) ?? null);
  const [attached, setAttached] = useState(false);
  const [layout, setLayout] = useMenuLayout();

  /*
   * Links such as /menu?category=soups or /menu?item=jollof-rice can arrive while this page is already
   * open (for example from the footer). Follow them instead of ignoring the new address.
   */
  const [modalMounted, setModalMounted] = useState(selected !== null);
  if (selected && !modalMounted) setModalMounted(true);

  const [seenLink, setSeenLink] = useState(`${initialCategory}|${initialItem}`);
  if (seenLink !== `${initialCategory}|${initialItem}`) {
    setSeenLink(`${initialCategory}|${initialItem}`);
    setCategory(cats.some((c) => c.slug === initialCategory) ? initialCategory : "all");
    setSelected(products.find((p) => p.slug === initialItem && p.isActive) ?? null);
  }

  // This ref belongs to the actual sticky element.
  const stickyRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // --------------------------------------------------
  // Header attachment detection
  // --------------------------------------------------

  const updateAttachment = useCallback(() => {
    const stickyElement = stickyRef.current;
    const header = document.querySelector<HTMLElement>("[data-site-header]");

    if (!stickyElement || !header || header.dataset.scrolled !== "true") {
      setAttached(false);
      return;
    }

    /*
     * The filters count as attached only when their actual sticky position
     * lines up with the floating header, so they do not change appearance
     * simply because the page has started scrolling.
     */
    const headerBottom = header.getBoundingClientRect().bottom;
    const stickyTop = stickyElement.getBoundingClientRect().top;
    setAttached(Math.abs(stickyTop - headerBottom) <= 4);
  }, []);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const stickyElement = stickyRef.current;
    if (!header || !stickyElement) return;

    updateAttachment();
    window.addEventListener("scroll", updateAttachment, { passive: true });
    window.addEventListener("resize", updateAttachment);

    // The header changes height as it turns into its floating state, even with no scrolling.
    const resizeObserver = new ResizeObserver(updateAttachment);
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
    window.history.replaceState(null, "", slug === "all" ? "/menu" : `/menu?category=${slug}`);

    // The page gets shorter when a category is chosen. If the visitor had scrolled past the
    // top of the results, bring them back so they do not land in the footer.
    requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (el && el.getBoundingClientRect().top < 0) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      }
    });
  }

  // --------------------------------------------------
  // Filtered products, grouped by category
  // --------------------------------------------------

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cats
      .map((c, index) => ({
        category: c,
        number: index + 1,
        items: products
          .filter((p) => p.isActive && p.categoryId === c.id)
          .filter((p) => !q || p.name.toLowerCase().includes(q))
          .filter((p) => !availableOnly || isOrderable(p.availability))
          .sort((a, b) => a.displayOrder - b.displayOrder),
      }))
      .filter((g) => (category === "all" || g.category.slug === category) && g.items.length > 0);
  }, [cats, products, category, query, availableOnly]);

  const shown = groups.reduce((sum, g) => sum + g.items.length, 0);
  const filtering = query.trim() !== "" || availableOnly || category !== "all";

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
     * IMPORTANT: the sticky bar and the results must stay inside this same parent.
     * A sticky element only sticks within its parent, so do not wrap the bar on its own.
     */
    <div>
      {/* Sticky menu navigation */}
      <div ref={stickyRef} className="sticky top-[56px] z-30 -mx-[var(--page-pad)] md:top-[72px]">
        <div
          className={cn(
            "mx-auto transition-all duration-300",
            attached
              ? "max-w-5xl rounded-b-2xl border border-t-0 border-line bg-main/95 px-4 pb-4 pt-2 shadow-xl shadow-black/15 backdrop-blur-xl md:px-5"
              : "max-w-[var(--container)] border-b border-line bg-main/95 px-[var(--page-pad)] py-3 backdrop-blur",
          )}
        >
          <div className="flex items-center gap-3">
            <div className="relative min-w-0 flex-1 md:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the menu"
                aria-label="Search the menu"
                className="w-full rounded-sm border border-line bg-surface py-2.5 pl-9 pr-4 text-sm transition-colors placeholder:text-muted focus-visible:border-ink"
              />
            </div>
            <div className="ml-auto">
              <LayoutToggle value={layout} onChange={setLayout} />
            </div>
          </div>

          <div role="group" aria-label="Menu categories" className={cn("no-scrollbar mt-3 flex gap-2 overflow-x-auto", attached && "border-t border-line/70 pt-3")}>
            {[{ slug: "all", name: "All", count: totalDishes }, ...cats.map((c) => ({ slug: c.slug, name: c.name, count: counts.get(c.id) ?? 0 }))].map((item) => (
              <button
                key={item.slug}
                type="button"
                aria-pressed={category === item.slug}
                onClick={() => pickCategory(item.slug)}
                className={cn(
                  "shrink-0 rounded-sm border px-4 py-2 text-sm font-semibold transition-colors",
                  category === item.slug ? "border-ink bg-inverse text-on-inverse" : "border-line text-ink/80 hover:border-ink/60 hover:text-ink",
                )}
              >
                {item.name}
                <span className="ml-2 text-xs font-medium opacity-60">{item.count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results summary and availability filter */}
      <div ref={resultsRef} className="flex scroll-mt-40 flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-6 text-sm text-muted">
        <p aria-live="polite">
          {shown} {shown === 1 ? "dish" : "dishes"}
          {groups.length > 1 && ` in ${groups.length} categories`}
          {filtering && (
            <>
              {" · "}
              <button type="button" onClick={clearFilters} className="underline underline-offset-4 hover:text-ink">
                Clear filters
              </button>
            </>
          )}
        </p>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="size-4 accent-[var(--brand-accent)]"
          />
          Available now only
        </label>
      </div>

      {/* Product groups */}
      <div className="mt-6 space-y-8 sm:space-y-10">
        {groups.length === 0 ? (
          <div className="rounded-md border border-line p-10 text-center">
            <p className="text-xl font-semibold">Nothing matches your search</p>
            <p className="mt-2 text-muted">Try another word or clear the filters.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-sm bg-accent px-5 py-2.5 font-semibold text-white transition-colors hover:bg-inverse hover:text-on-inverse"
            >
              Clear filters
            </button>
          </div>
        ) : (
          groups.map((g) => (
            <CategorySection key={g.category.id} number={g.number} category={g.category} count={g.items.length}>
              {/* Keyed by layout so switching fades in the new arrangement */}
              <div key={layout} style={{ animation: "fade-in 250ms ease-out" }}>
                {layout === "cards" ? (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {g.items.map((p) => (
                      <ProductCard key={p.id} product={p} whatsappNumber={whatsappNumber} onViewDetails={setSelected} />
                    ))}
                  </div>
                ) : (
                  <div className="divide-y divide-line">
                    {g.items.map((p) => (
                      <ProductRow key={p.id} product={p} whatsappNumber={whatsappNumber} onViewDetails={setSelected} />
                    ))}
                  </div>
                )}
              </div>
            </CategorySection>
          ))
        )}
      </div>

      {/* Product modal */}
      {modalMounted && <ProductModal product={selected} whatsappNumber={whatsappNumber} onClose={() => {
          setSelected(null);
          if (initialItem && window.location.search.includes("item=")) window.history.replaceState(null, "", category === "all" ? "/menu" : `/menu?category=${category}`);
        }} />}
    </div>
  );
}