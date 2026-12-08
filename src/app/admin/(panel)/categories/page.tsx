import type { Metadata } from "next";
import { CategoryManager } from "@/components/admin/category-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAllCategories, listAllProducts } from "@/services/admin-products";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireAdmin("content.manage");
  const [categories, products] = await Promise.all([listAllCategories(), listAllProducts()]);
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
  const rows = categories.map((c) => ({ ...c, productCount: counts.get(c.id) ?? 0 }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <AdminPageHeader title="Categories" description="Group the menu and choose the pictures shown on the homepage." />
      <CategoryManager categories={rows} />
    </div>
  );
}
