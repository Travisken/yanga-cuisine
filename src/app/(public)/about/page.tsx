import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/layout/page-header";
import { OrderCta } from "@/components/home/order-cta";
import { getSettings } from "@/services/content";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "About",
  description: "Yanga Cuisine is a food business in Yenagoa, Bayelsa State serving rice, pasta, soups, burgers, snacks and drinks.",
  alternates: { canonical: "/about" },
};

const expectations = [
  { title: "Order your way", text: "Choose your dishes on the site and send the order on WhatsApp." },
  { title: "Confirmed with you", text: "We confirm availability, delivery and the total before anything is final." },
  { title: "Answers from a person", text: "Questions about the menu, delivery or timing go straight to the team." },
];

export default async function AboutPage() {
  const settings = await getSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, "Hello Yanga Cuisine, I have a question.");

  return (
    <>
      <div className="contour-bg px-[var(--page-pad)] pb-[var(--section-y)] pt-28 md:pt-36">
        <PageHeader title="About us" intro="Good food from Yenagoa, made for people with things to do." />
        <div className="mx-auto mt-14 grid max-w-[var(--container)] items-center gap-10 md:grid-cols-2">
          <div className="space-y-5 text-lg text-muted">
            <p>
              Yanga Cuisine serves rice dishes, pasta, soups, yam, snacks, burgers and drinks in Yenagoa, Bayelsa State.
            </p>
            <p className="text-2xl font-semibold leading-snug text-ink">
              Don’t let hunger slow you down. Fuel your body with balanced meals that keep you energized, productive, and ready for whatever the day brings.
            </p>
          </div>
          <div className="relative aspect-[5/4] overflow-hidden rounded-lg ">
            <Image
              src="/brand/rice-collage.jpg"
              alt="Four Yanga Cuisine rice dishes side by side"
              fill
              sizes="(min-width:800px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <section className="bg-alt px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="expect-heading">
        <div className="mx-auto max-w-[var(--container)]">
          <h2 id="expect-heading" className="mb-10 text-4xl font-bold tracking-tight md:text-5xl">What to expect</h2>
          <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
            {expectations.map((e) => (
              <div key={e.title} className="bg-main p-6">
                <h3 className="text-xl font-semibold">{e.title}</h3>
                <p className="mt-2 text-muted">{e.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <OrderCta whatsappUrl={whatsappUrl} />
    </>
  );
}
