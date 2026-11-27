import type { Metadata } from "next";
import { AdministratorsManager } from "@/components/admin/administrators-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAdmins } from "@/services/admin-users";

export const metadata: Metadata = { title: "Administrators" };

export default async function AdministratorsPage() {
  const me = await requireAdmin("admins.manage");
  const admins = await listAdmins();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Administrators</h1>
        <p className="mt-1 text-muted">Who can sign in to this dashboard, and what they can do. Role changes sign the person out so the new access applies immediately.</p>
      </div>
      <AdministratorsManager admins={admins} currentUid={me.uid} />
    </div>
  );
}
