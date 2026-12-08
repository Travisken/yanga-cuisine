import type { Metadata } from "next";
import { AuditLogTable } from "@/components/admin/audit-log-table";
import { requireAdmin } from "@/lib/auth/session";
import { listAuditLogs } from "@/services/admin-audit";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Audit logs" };

export default async function AuditLogsPage() {
  await requireAdmin("audit.view");
  const rows = await listAuditLogs();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <AdminPageHeader title="Audit logs" description="A record of sign-ins and changes made in this dashboard. Entries are written by the server and cannot be edited here. Showing the latest 300." />
      <AuditLogTable rows={rows} />
    </div>
  );
}
