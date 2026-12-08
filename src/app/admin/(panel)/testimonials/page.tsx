import type { Metadata } from "next";
import { TestimonialsManager } from "@/components/admin/testimonials-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAllTestimonials } from "@/services/admin-products";
import { AdminPageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsAdminPage() {
  await requireAdmin("content.manage");
  const items = await listAllTestimonials();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <AdminPageHeader title="Testimonials" description="Real customer reviews shown on the homepage. The section stays hidden until you add one." />
      <TestimonialsManager items={items} />
    </div>
  );
}
