import type { Metadata } from "next";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { requireAdmin } from "@/lib/auth/session";
import { can } from "@/lib/permissions";
import { getDashboardStats } from "@/services/admin-stats";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Overview" };

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-line bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-4xl font-extrabold tracking-tight text-accent-text">{value}</p>
    </div>
  );
}

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const admin = await requireAdmin();
  const { denied } = await searchParams;
  const stats = await getDashboardStats();
  const showContent = can(admin.role, "content.manage");
  const showOrders = can(admin.role, "orders.manage");

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {denied && (
        <p role="alert" className="rounded-sm border border-error px-4 py-3 text-sm text-error">
          You do not have permission to open that section.
        </p>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <AdminPageHeader title={`Welcome back, ${admin.displayName}`} description={format(new Date(), "EEEE d MMMM yyyy")} eyebrow="Overview" />
        <Link href="/" target="_blank" className="rounded-sm border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-alt">
          View website
        </Link>
      </div>

      {!stats ? (
        <p className="rounded-sm border border-line bg-surface p-6 text-muted">
          Figures are unavailable because the server is not connected to Firebase.
        </p>
      ) : (
        <>
          <section aria-label="Statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {showContent && <Stat label="Total products" value={stats.totalProducts} />}
            {showContent && <Stat label="Active products" value={stats.activeProducts} />}
            {showContent && <Stat label="Sold out" value={stats.soldOutProducts} />}
            {showOrders && <Stat label="New enquiries" value={stats.newEnquiries} />}
            {showOrders && <Stat label="Pending enquiries" value={stats.pendingEnquiries} />}
          </section>

          {showOrders && (
            <section aria-labelledby="recent-heading" className="rounded-sm border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 id="recent-heading" className="text-lg font-semibold">Recent enquiries</h2>
                <Link href="/admin/orders" className="text-sm font-semibold underline underline-offset-4 hover:text-accent-text">View all</Link>
              </div>
              {stats.recent.length === 0 ? (
                <p className="px-5 py-8 text-muted">No enquiries yet. They appear here when customers order through the menu.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {stats.recent.map((e) => (
                    <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
                      <span className="font-medium">{e.summary}</span>
                      <span className="flex items-center gap-3 text-sm text-muted">
                        <span className="rounded-sm bg-alt px-2 py-0.5 capitalize text-ink">{e.status}</span>
                        {e.createdAt && formatDistanceToNow(e.createdAt, { addSuffix: true })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
