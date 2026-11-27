"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Search } from "lucide-react";
import type { AuditRow } from "@/services/admin-audit";

const PAGE_SIZE = 20;
const field = "rounded-sm border border-line bg-surface px-3 py-2.5 text-sm";

const labels: Record<string, string> = {
  "admin.signed_in": "Signed in",
  "admin.signed_out": "Signed out",
  "product.created": "Product created",
  "product.updated": "Product updated",
  "product.deleted": "Product deleted",
  "product.availability_changed": "Availability changed",
  "category.created": "Category created",
  "category.updated": "Category updated",
  "category.deleted": "Category deleted",
  "settings.updated": "Settings changed",
  "homepage.updated": "Homepage changed",
  "gallery.created": "Gallery item added",
  "gallery.updated": "Gallery item updated",
  "gallery.deleted": "Gallery item removed",
  "testimonial.created": "Review added",
  "testimonial.updated": "Review updated",
  "testimonial.deleted": "Review deleted",
  "enquiry.status_updated": "Enquiry status changed",
  "enquiry.updated": "Enquiry updated",
  "message.status_updated": "Message status changed",
  "administrator.invited": "Administrator invited",
  "administrator.role_changed": "Role changed",
  "administrator.enabled": "Access enabled",
  "administrator.disabled": "Access disabled",
  "administrator.removed": "Administrator removed",
};
const label = (a: string) => labels[a] ?? a;

export function AuditLogTable({ rows }: { rows: AuditRow[] }) {
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("all");
  const [page, setPage] = useState(1);

  const actions = useMemo(() => [...new Set(rows.map((r) => r.action))].sort(), [rows]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) => (action === "all" || r.action === action) && (!q || `${r.actor} ${label(r.action)} ${r.details} ${r.target}`.toLowerCase().includes(q)),
    );
  }, [rows, query, action]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" aria-label="Search the log" placeholder="Search by person or detail" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} className={`${field} w-full pl-9`} />
        </div>
        <select aria-label="Filter by action" value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} className={field}>
          <option value="all">All actions</option>
          {actions.map((a) => <option key={a} value={a}>{label(a)}</option>)}
        </select>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-md border border-line bg-surface p-10 text-center">
          <p className="text-lg font-semibold">Nothing recorded yet</p>
          <p className="mt-1 text-muted">Sign-ins and every change made in this dashboard appear here.</p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-md border border-line bg-surface p-10 text-center text-muted">Nothing matches these filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-3 font-semibold">When</th><th className="px-4 py-3 font-semibold">Who</th><th className="px-4 py-3 font-semibold">Action</th><th className="px-4 py-3 font-semibold">Details</th></tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {slice.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-muted" suppressHydrationWarning>{r.createdAt ? format(new Date(r.createdAt), "d MMM yyyy, h:mm a") : "—"}</td>
                  <td className="px-4 py-3 font-medium">{r.actor}</td>
                  <td className="px-4 py-3">{label(r.action)}</td>
                  <td className="px-4 py-3 text-muted">{r.details || r.target || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Page {current} of {pages} · {filtered.length} entries</span>
          <div className="flex gap-2">
            <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className="rounded-sm border border-line px-3 py-2 disabled:opacity-40">Previous</button>
            <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className="rounded-sm border border-line px-3 py-2 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
