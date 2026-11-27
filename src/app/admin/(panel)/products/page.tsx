import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductsTable } from "@/components/admin/products-table";
import { requireAdmin } from "@/lib/auth/session";
import { listAllCategories, listAllProducts } from "@/services/admin-products";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  await requireAdmin("content.manage");
  const [products, categories] = await Promise.all([listAllProducts(), listAllCategories()]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="mt-1 text-muted">Everything on the menu. Changes appear on the website within moments.</p>
        </div>
        <Link href="/admin/products/new" className="flex items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand">
          <Plus className="size-4" aria-hidden /> Add product
        </Link>
      </div>
      <ProductsTable products={products} categories={categories} />
    </div>
  );
}
