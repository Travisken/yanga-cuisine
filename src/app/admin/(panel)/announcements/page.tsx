import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AnnouncementsManager } from "@/components/admin/announcements-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAllAnnouncements } from "@/services/admin-announcements";

export const metadata: Metadata = { title: "Banners & events" };

export default async function AnnouncementsAdminPage() {
  await requireAdmin("content.manage");
  await connection();
  const { items, now } = await listAllAnnouncements();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <AdminPageHeader
        title="Banners & events"
        description="Announce events, ticket sales and special offers. Banners can show in a strip at the top of every page and in a “What’s on” section on the homepage. Add, edit, hide or delete them any time."
      />
      <AnnouncementsManager items={items} now={now} />
    </div>
  );
}
