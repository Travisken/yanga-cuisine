import Link from "next/link";
import { Clock, MapPin, Truck } from "lucide-react";
import type { SiteSettings } from "@/types";

/** Address, hours and delivery from Business settings. Parts that are blank are left out, never invented. */
export function VisitUs({ settings }: { settings: SiteSettings }) {
  const { address, openingHours, deliveryInfo, businessName } = settings;
  if (!address && openingHours.length === 0 && !deliveryInfo) return null;

  const directions = address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : null;
  const cell = "rounded-md border border-line bg-surface p-6";

  return (
    <section className="cv-auto px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="visit-heading">
      <div className="mx-auto max-w-[var(--container)]">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-accent-text">Find us</p>
            <h2 id="visit-heading" className="text-4xl font-bold tracking-tight md:text-5xl">Visit {businessName}</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {directions && (
              <a href={directions} target="_blank" rel="noopener noreferrer" className="rounded-sm bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-inverse hover:text-on-inverse">
                Get directions
              </a>
            )}
            <Link href="/contact" className="rounded-sm border border-ink/50 px-5 py-3 text-sm font-semibold transition-colors hover:bg-inverse hover:text-on-inverse">
              Contact us
            </Link>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {address && (
            <div className={cell}>
              <MapPin className="size-6 text-accent-text" aria-hidden />
              <h3 className="mt-4 font-semibold">Address</h3>
              <p className="mt-2 text-muted">{address}</p>
            </div>
          )}
          {openingHours.length > 0 && (
            <div className={cell}>
              <Clock className="size-6 text-accent-text" aria-hidden />
              <h3 className="mt-4 font-semibold">Opening hours</h3>
              <ul className="mt-2 space-y-2 text-muted">
                {openingHours.map((h) => (
                  <li key={h.label}>
                    <span className="text-ink">{h.label}</span>
                    <br />
                    {h.hours}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {deliveryInfo && (
            <div className={cell}>
              <Truck className="size-6 text-accent-text" aria-hidden />
              <h3 className="mt-4 font-semibold">Delivery</h3>
              <p className="mt-2 text-muted">{deliveryInfo}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
