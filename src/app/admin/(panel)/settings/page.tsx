import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/auth/session";
import { readSettings } from "@/services/admin-settings";

export const metadata: Metadata = { title: "Business settings" };

export default async function SettingsPage() {
  await requireAdmin("settings.manage");
  const settings = await readSettings();

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight">Business settings</h1>
        <p className="mt-1 text-muted">Contact details, hours and delivery information shown across the website.</p>
      </div>
      <SettingsForm initial={settings} />
    </div>
  );
}
