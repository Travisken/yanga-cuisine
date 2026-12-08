
import { Suspense } from "react";
import { AdminChrome } from "@/components/admin/admin-chrome";
import { adminNav } from "@/config/admin-nav";
import { requireAdmin } from "@/lib/auth/session";
import { can, roleLabel } from "@/lib/permissions";

async function Shell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const items = adminNav.filter((i) => can(admin.role, i.permission));

  return (
    <AdminChrome
      items={items}
      user={{
        name: admin.displayName,
        email: admin.email,
        roleLabel: roleLabel[admin.role],
      }}
    >
      {children}
    </AdminChrome>
  );
}

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="admin-root p-8">
          <div className="h-8 w-48 animate-pulse rounded-sm bg-alt" />
        </div>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  );
}
