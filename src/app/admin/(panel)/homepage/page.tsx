import type { Metadata } from "next";
import { HomepageForm } from "@/components/admin/homepage-form";
import { requireAdmin } from "@/lib/auth/session";
import { readHomepage } from "@/services/admin-homepage";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Homepage" };

export default async function HomepageEditorPage() {
  await requireAdmin("content.manage");
  const content = await readHomepage();

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-3xl"><AdminPageHeader title="Homepage" description="The words and pictures at the top of the website, plus the optional promotion." /></div>
      <HomepageForm initial={content} />
    </div>
  );
}
