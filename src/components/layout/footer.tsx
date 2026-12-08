import Link from "next/link";
import { Logo } from "./logo";
import { CopyrightYear } from "./copyright-year";
import type { Category, SiteSettings } from "@/types";

export function Footer({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  return (
    <footer data-theme="dark" className="cv-auto border-t border-line bg-brand-deep text-ink">
      <div className="mx-auto grid max-w-[var(--container)] gap-10 px-[var(--page-pad)] py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo className="h-14" />
          <p className="text-sm text-muted">{settings.tagline}</p>
        </div>
        <div>
          <h2 className="mb-3 font-semibold">Explore</h2>
          <ul className="space-y-2 text-sm text-muted">
            {["menu", "about", "gallery", "contact"].map((p) => (
              <li key={p}>
                <Link href={`/${p}`} className="inline-block py-1 capitalize hover:text-ink hover:translate-x-1 duration-300 ease-in-out">
                  {p}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-semibold">Menu</h2>
          <ul className="space-y-2 text-sm text-muted">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/menu?category=${c.slug}`} className="inline-block py-1 hover:text-ink hover:translate-x-1 duration-300 ease-in-out">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3 text-sm text-muted">
          <h2 className="font-semibold text-ink">Visit and contact</h2>
          {settings.address && <p>{settings.address}</p>}
          {settings.phone && <p>{settings.phone}</p>}
          {settings.openingHours.map((h) => (
            <p key={h.label}>
              <span className="text-ink">{h.label}</span>
              <br />
              {h.hours}
            </p>
          ))}
          <div className="flex flex-wrap gap-x-4">
            {[
              ["Instagram", settings.instagramUrl],
              ["Facebook", settings.facebookUrl],
              ["TikTok", settings.tiktokUrl],
            ].map(([label, url]) =>
              url ? (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 hover:text-ink">
                  {label}
                </a>
              ) : null,
            )}
          </div>
        </div>
      </div>
      <p className="border-t border-line px-(--page-pad) py-5 text-center text-xs text-muted">
        © <CopyrightYear /> {settings.businessName}
      </p>
    </footer>
  );
}
