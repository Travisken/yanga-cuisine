import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/auth/session";
import { readSettings } from "@/services/admin-settings";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Business settings" };

export default async function SettingsPage() {
  await requireAdmin("settings.manage");
  const settings = await readSettings();

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-3xl"><AdminPageHeader title="Business settings" description="Contact details, hours and delivery information shown across the website." /></div>
      <SettingsForm initial={settings} />
    </div>
  );
}
