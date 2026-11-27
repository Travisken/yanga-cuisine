import type { Metadata } from "next";
import { HomepageForm } from "@/components/admin/homepage-form";
import { requireAdmin } from "@/lib/auth/session";
import { readHomepage } from "@/services/admin-homepage";

export const metadata: Metadata = { title: "Homepage" };

export default async function HomepageEditorPage() {
  await requireAdmin("content.manage");
  const content = await readHomepage();

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight">Homepage</h1>
        <p className="mt-1 text-muted">The words and pictures at the top of the website, plus the optional promotion.</p>
      </div>
      <HomepageForm initial={content} />
    </div>
  );
}
