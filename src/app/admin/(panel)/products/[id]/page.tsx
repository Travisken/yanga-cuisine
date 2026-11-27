import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth/session";
import { getProductById, listAllCategories } from "@/services/admin-products";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("content.manage");
  const { id } = await params;
  const [product, categories] = await Promise.all([getProductById(id), listAllCategories()]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight">Edit {product.name}</h1>
      <ProductForm product={product} categories={categories} nextOrder={product.displayOrder} />
    </div>
  );
}
