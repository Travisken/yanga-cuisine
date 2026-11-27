import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/contact/contact-form";
import { getSettings } from "@/services/content";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Yanga Cuisine in Yenagoa: opening hours, delivery information and a message form.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const wa = buildWhatsAppUrl(s.whatsappNumber, "Hello Yanga Cuisine, I have a question.");
  const mapsUrl = s.mapsUrl || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : null);
  const link = "underline underline-offset-4 hover:text-accent-text";

  return (
    <div className="contour-bg px-[var(--page-pad)] pb-[var(--section-y)] pt-28 md:pt-36">
      <PageHeader title="Contact" intro="Questions about the menu, delivery or an order? Reach us here." />
      <div className="mx-auto mt-12 grid max-w-[var(--container)] gap-12 lg:grid-cols-2">
        <dl className="space-y-7">
          {wa && (
            <div>
              <dt className="font-semibold">WhatsApp</dt>
              <dd className="mt-1 text-muted"><a href={wa} target="_blank" rel="noopener noreferrer" className={link}>Start a chat</a></dd>
            </div>
          )}
          {s.phone && (
            <div>
              <dt className="font-semibold">Phone</dt>
              <dd className="mt-1 text-muted"><a href={`tel:${s.phone.replace(/\s/g, "")}`} className={link}>{s.phone}</a></dd>
            </div>
          )}
          {s.instagramUrl && (
            <div>
              <dt className="font-semibold">Instagram</dt>
              <dd className="mt-1 text-muted"><a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className={link}>Follow us</a></dd>
            </div>
          )}
          {s.address && (
            <div>
              <dt className="font-semibold">Address</dt>
              <dd className="mt-1 text-muted">
                {s.address}
                {mapsUrl && (
                  <>
                    <br />
                    <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={link}>{s.mapsUrl ? "Open in Google Maps" : "Search this address on Google Maps"}</a>
                  </>
                )}
              </dd>
            </div>
          )}
          <div>
            <dt className="font-semibold">Opening hours</dt>
            <dd className="mt-1 space-y-1 text-muted">
              {s.openingHours.map((h) => (
                <p key={h.label}>{h.label}: {h.hours}</p>
              ))}
            </dd>
          </div>
          {s.deliveryInfo && (
            <div>
              <dt className="font-semibold">Delivery</dt>
              <dd className="mt-1 text-muted">{s.deliveryInfo}</dd>
            </div>
          )}
        </dl>
        <div className="rounded-md border border-line bg-alt/60 p-6 md:p-8">
          <h2 className="mb-6 text-2xl font-bold">Send a message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
