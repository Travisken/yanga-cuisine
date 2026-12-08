import Image from "next/image";
import Link from "next/link";

interface HeroProps {
  headline: string;
  description: string;
  primaryLabel: string;
  secondaryLabel: string;
  imageUrl: string;
  imageAlt: string;
  whatsappUrl: string | null;
}

/**
 * Server-rendered with CSS-only entrance animation: the headline and plate are in the first HTML the
 * browser receives and animate on first paint, with no JavaScript needed. Important on slow connections.
 */
export function Hero({ headline, description, primaryLabel, secondaryLabel, imageUrl, imageAlt, whatsappUrl }: HeroProps) {
  const lines = headline.split("\n");
  return (
    <section className="contour-bg overflow-hidden pt-24 md:pt-0">
      <div className="mx-auto grid min-h-[100svh] max-w-[var(--container)] items-center gap-8 px-[var(--page-pad)] pb-12 md:grid-cols-[1.05fr_1fr] md:gap-4 md:pb-0 md:pt-28">
        <div className="anim-pop order-first mx-auto aspect-square w-[min(78vw,30rem)] md:order-last md:w-[min(46vw,40rem)] md:translate-x-[8%]">
          <div className="relative size-full overflow-hidden rounded-full border-[10px] border-frame bg-alt shadow-2xl shadow-black/50">
            <Image
              src={imageUrl || "/brand/hero-plate.jpg"}
              alt={imageAlt}
              fill
              priority
              fetchPriority="high"
              sizes="(min-width:768px) 46vw, 78vw"
              className="object-cover"
            />
          </div>
        </div>

        <div>
          <h1 className="display anim-rise" style={{ "--d": "100ms" } as React.CSSProperties}>
            {lines.map((line, i) => (
              <span key={i}>
                {line}
                {i < lines.length - 1 && <br />}
              </span>
            ))}
          </h1>
          <p className="anim-rise mt-6 max-w-md text-lg text-muted" style={{ "--d": "250ms" } as React.CSSProperties}>
            {description}
          </p>
          <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ "--d": "400ms" } as React.CSSProperties}>
            <Link
              href="/menu"
              className="rounded-sm bg-accent px-6 py-3.5 font-semibold text-white transition-colors hover:bg-inverse hover:text-on-inverse"
            >
              {primaryLabel}
            </Link>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm border border-ink/60 px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-inverse hover:text-on-inverse"
              >
                {secondaryLabel}
              </a>
            ) : (
              <Link
                href="/contact"
                className="rounded-sm border border-ink/60 px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-inverse hover:text-on-inverse"
              >
                Contact us
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
