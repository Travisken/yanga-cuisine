import type { Metadata } from "next";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAllGallery } from "@/services/admin-products";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryAdminPage() {
  await requireAdmin("content.manage");
  const items = await listAllGallery();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Gallery</h1>
        <p className="mt-1 text-muted">Photos and videos shown in the website gallery. The homepage previews the first six visible items.</p>
      </div>
      <GalleryManager items={items} />
    </div>
  );
}
