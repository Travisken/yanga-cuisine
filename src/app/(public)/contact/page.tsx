import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactHero } from "@/components/contact/contact-hero";
import { MapEmbed } from "@/components/contact/map-embed";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site-url";
import { contactHero } from "@/config/contact-hero";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getSettings } from "@/services/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Yanga Cuisine in Yenagoa: opening hours, delivery information and a message form.",
  alternates: { canonical: "/contact" },
};

const link = "underline underline-offset-4 hover:text-accent-text";

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{label}</dt>
      <dd className="mt-2 space-y-1 text-sm leading-relaxed text-muted">{children}</dd>
    </div>
  );
}

export default async function ContactPage() {
  const s = await getSettings();
  const wa = buildWhatsAppUrl(s.whatsappNumber, "Hello Yanga Cuisine, I have a question.");
  const mapsUrl = s.mapsUrl || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : null);
  const directionsUrl = s.address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address)}` : null;
  const socials = [
    ["Instagram", s.instagramUrl],
    ["Facebook", s.facebookUrl],
    ["TikTok", s.tiktokUrl],
  ].filter((x): x is [string, string] => Boolean(x[1]));

  return (
    <div className="bg-main px-[var(--page-pad)] pb-[var(--section-y)] pt-24 md:pt-28">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }], siteUrl())} />
      <div className="mx-auto max-w-[90rem]">
        <ContactHero title={contactHero.title} videoSrc={contactHero.video.src} poster={contactHero.video.poster} />
      </div>

      <div className="mx-auto mt-16 grid max-w-[var(--container)] gap-14 lg:mt-24 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div>
          <p className="text-sm font-medium text-accent-text">get in touch</p>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
            We are always ready to help you and answer your questions
          </h2>
          <p className="mt-6 max-w-md text-muted">
            Ask about the menu, delivery or an order. Message us on WhatsApp, call, or send the form and we will get back to you.
          </p>

          <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {s.phone && (
              <Info label="Phone">
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className={link}>{s.phone}</a>
              </Info>
            )}
            {wa && (
              <Info label="WhatsApp">
                <a href={wa} target="_blank" rel="noopener noreferrer" className={link}>Start a chat</a>
              </Info>
            )}
            {s.address && <Info label="Our location">{s.address}</Info>}
            <Info label="Opening hours">
              {s.openingHours.map((h) => (
                <p key={h.label}>{h.label}: {h.hours}</p>
              ))}
            </Info>
            {s.deliveryInfo && <Info label="Delivery">{s.deliveryInfo}</Info>}
            {socials.length > 0 && (
              <Info label="Social network">
                <span className="flex flex-wrap gap-x-5 gap-y-1">
                  {socials.map(([name, url]) => (
                    <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={link}>{name}</a>
                  ))}
                </span>
              </Info>
            )}
          </dl>
        </div>

        <div className="self-start rounded-md bg-surface p-6 md:p-10">
          <h2 className="text-2xl font-semibold">Get in touch</h2>
          <p className="mb-8 mt-2 text-sm text-muted">Tell us what you need and we will reply.</p>
          <ContactForm />
        </div>
      </div>

      {(s.mapEmbedUrl || s.address) && (
        <section aria-labelledby="map-heading" className="mx-auto mt-16 max-w-[90rem] lg:mt-24">
          <h2 id="map-heading" className="sr-only">Find us</h2>
          <div className="relative h-[26rem] overflow-hidden rounded-sm border border-line md:h-[32rem]">
            {s.mapEmbedUrl ? (
              <MapEmbed src={s.mapEmbedUrl} title={`Map showing ${s.businessName}`} />
            ) : (
              <div data-theme="dark" className="contour-bg flex size-full items-end bg-gradient-to-br from-brand to-brand-deep p-6 text-ink">
                <p className="max-w-xs text-sm text-muted">The live map appears here once the exact location is added in the admin.</p>
              </div>
            )}

            <div className="absolute left-4 top-4 max-w-[17rem] rounded-md bg-paper p-4 text-on-paper shadow-xl sm:left-6 sm:top-6">
              <p className="font-bold">{s.businessName}</p>
              {s.address && <p className="mt-1 text-sm opacity-80">{s.address}</p>}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                {directionsUrl && <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand">Get directions</a>}
                {mapsUrl && <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand">View larger map</a>}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}