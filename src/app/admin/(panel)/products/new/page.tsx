import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth/session";
import { listAllCategories, listAllProducts } from "@/services/admin-products";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireAdmin("content.manage");
  const [categories, products] = await Promise.all([listAllCategories(), listAllProducts()]);
  const nextOrder = products.reduce((max, p) => Math.max(max, p.displayOrder + 1), 0);

  return (
    <div className="space-y-6">
      <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight">Add product</h1>
      {categories.length === 0 ? (
        <p className="mx-auto max-w-3xl rounded-md border border-line bg-surface p-6 text-muted">
          Create at least one category first (run <code>npm run seed</code> to load the starter categories).
        </p>
      ) : (
        <ProductForm product={null} categories={categories} nextOrder={nextOrder} />
      )}
    </div>
  );
}
