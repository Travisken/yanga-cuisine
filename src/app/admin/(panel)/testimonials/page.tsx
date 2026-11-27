import type { Metadata } from "next";
import { TestimonialsManager } from "@/components/admin/testimonials-manager";
import { requireAdmin } from "@/lib/auth/session";
import { listAllTestimonials } from "@/services/admin-products";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsAdminPage() {
  await requireAdmin("content.manage");
  const items = await listAllTestimonials();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Testimonials</h1>
        <p className="mt-1 text-muted">Real customer reviews shown on the homepage. The section stays hidden until you add one.</p>
      </div>
      <TestimonialsManager items={items} />
    </div>
  );
}
