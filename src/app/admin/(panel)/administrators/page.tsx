import type { Metadata } from "next";
import { AdministratorsManager } from "@/components/admin/administrators-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAdmins } from "@/services/admin-users";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Administrators" };

export default async function AdministratorsPage() {
  const me = await requireAdmin("admins.manage");
  const admins = await listAdmins();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <AdminPageHeader title="Administrators" description="Who can sign in to this dashboard, and what they can do. Role changes sign the person out so the new access applies immediately." />
      <AdministratorsManager admins={admins} currentUid={me.uid} />
    </div>
  );
}
