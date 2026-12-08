import Image from "next/image";
import Link from "next/link";
import type { HomepageContent } from "@/types";
import { cn } from "@/lib/utils";

export function PromoBanner({ content }: { content: HomepageContent }) {
  const { promoActive, promoHeading, promoDescription, promoCtaLabel, promoCtaHref, promoImageUrl } = content;
  if (!promoActive || !promoHeading || !promoCtaLabel || !promoCtaHref) return null;

  const cta = "mt-8 inline-block rounded-sm bg-inverse px-6 py-3.5 font-semibold text-on-inverse transition-colors hover:bg-accent hover:text-white";
  const internal = promoCtaHref.startsWith("/");

  return (
    <section className="cv-auto px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="promo-heading">
      <div data-theme="dark" className={cn("relative mx-auto max-w-[var(--container)] overflow-hidden rounded-sm text-ink", !promoImageUrl && "contour-bg bg-brand")}>
        {promoImageUrl && (
          <>
            <Image src={promoImageUrl} alt="" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/55" aria-hidden />
          </>
        )}
        <div className="relative px-6 py-16 md:px-16 md:py-24">
          <h2 id="promo-heading" className="display max-w-3xl">{promoHeading}</h2>
          {promoDescription && <p className="mt-5 max-w-lg text-lg text-ink/85">{promoDescription}</p>}
          {internal ? (
            <Link href={promoCtaHref} className={cta}>{promoCtaLabel}</Link>
          ) : (
            <a href={promoCtaHref} target="_blank" rel="noopener noreferrer" className={cta}>{promoCtaLabel}</a>
          )}
        </div>
      </div>
    </section>
  );
}
