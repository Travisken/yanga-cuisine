"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "./confirm-dialog";
import { availabilityOptions } from "./product-form";
import { deleteProduct, duplicateProduct, setProductAvailability } from "@/actions/products";
import { priceLabel } from "@/lib/product";
import type { Availability, Category, Product } from "@/types";

const PAGE_SIZE = 15;
const field = "rounded-sm border border-line bg-surface px-3 py-2.5 text-sm";

export function ProductsTable({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [pending, startTransition] = useTransition();

  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!q || p.name.toLowerCase().includes(q)) &&
        (category === "all" || p.categoryId === category) &&
        (availability === "all" || p.availability === availability),
    );
  }, [products, query, category, availability]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function run(action: () => Promise<{ ok: boolean; error?: string }>, success: string) {
    startTransition(async () => {
      try {
        const res = await action();
        if (res.ok) {
          toast.success(success);
          router.refresh();
        } else toast.error(res.error ?? "Something went wrong.");
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search products"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            className={`${field} w-full pl-9`}
          />
        </div>
        <select aria-label="Filter by category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={field}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select aria-label="Filter by availability" value={availability} onChange={(e) => { setAvailability(e.target.value); setPage(1); }} className={field}>
          <option value="all">All availability</option>
          {availabilityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {products.length === 0 ? (
        <div className="rounded-md border border-line bg-surface p-10 text-center">
          <p className="text-lg font-semibold">No products yet</p>
          <p className="mt-1 text-muted">Add your first product, or run <code>npm run seed</code> to load the provisional menu.</p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-md border border-line bg-surface p-10 text-center text-muted">No products match these filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Availability</th>
                <th className="px-4 py-3 font-semibold">Flags</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id} className={p.isActive ? "" : "opacity-60"}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-sm bg-alt">
                        {p.imageUrl && <Image src={p.imageUrl} alt="" fill sizes="40px" className="object-cover" />}
                      </div>
                      <Link href={`/admin/products/${p.id}`} className="font-semibold hover:underline">{p.name}</Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{categoryName.get(p.categoryId) ?? "Unknown"}</td>
                  <td className="px-4 py-3 font-medium">{priceLabel(p)}</td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Availability for ${p.name}`}
                      value={p.availability}
                      disabled={pending}
                      onChange={(e) => run(() => setProductAvailability(p.id, e.target.value as Availability), "Availability updated")}
                      className={`${field} py-1.5`}
                    >
                      {availabilityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {p.isBestSeller && <span className="rounded-sm bg-accent px-2 py-0.5 font-semibold text-white">Best seller</span>}
                      <span className="rounded-sm bg-alt px-2 py-0.5">{p.isActive ? "Visible" : "Hidden"}</span>
                      {p.unverified && <span className="rounded-sm bg-warning/25 px-2 py-0.5">Unverified</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`} className="rounded-sm p-2 hover:bg-alt"><Pencil className="size-4" /></Link>
                      <button type="button" aria-label={`Duplicate ${p.name}`} disabled={pending} onClick={() => run(() => duplicateProduct(p.id), "Product duplicated (hidden until you publish it)")} className="rounded-sm p-2 hover:bg-alt disabled:opacity-50"><Copy className="size-4" /></button>
                      <button type="button" aria-label={`Delete ${p.name}`} onClick={() => setToDelete(p)} className="rounded-sm p-2 text-error hover:bg-alt"><Trash2 className="size-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Page {current} of {pages} · {filtered.length} products</span>
          <div className="flex gap-2">
            <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className="rounded-sm border border-line px-3 py-2 disabled:opacity-40">Previous</button>
            <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className="rounded-sm border border-line px-3 py-2 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete ${toDelete?.name ?? "product"}?`}
        description="This removes it from the menu permanently. Past enquiries keep their own copy of the name and price. To hide it instead, edit it and turn off “Visible on the website”."
        confirmLabel="Delete product"
        pending={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const target = toDelete;
          if (!target) return;
          run(() => deleteProduct(target.id), "Product deleted");
          setToDelete(null);
        }}
      />
    </div>
  );
}
