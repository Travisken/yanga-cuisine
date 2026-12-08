import type { Metadata } from "next";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAllGallery } from "@/services/admin-products";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryAdminPage() {
  await requireAdmin("content.manage");
  const items = await listAllGallery();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <AdminPageHeader title="Gallery" description="Photos and videos shown in the website gallery. The homepage previews the first six visible items." />
      <GalleryManager items={items} />
    </div>
  );
}
