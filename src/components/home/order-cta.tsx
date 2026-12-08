import Link from "next/link";

/** Closing call to action. A brand-coloured panel in both themes. */
export function OrderCta({ whatsappUrl }: { whatsappUrl: string | null }) {
  const secondary =
    "rounded-sm border border-ink/70 px-6 py-3 font-semibold transition-colors hover:bg-inverse hover:text-on-inverse";
  return (
    <section className="cv-auto px-(--page-pad) py-(--section-y)" aria-labelledby="cta-heading">
      <div data-theme="dark" className="contour-bg mx-auto max-w-(--container) rounded-2xl bg-brand px-6 py-10 text-ink sm:px-10 sm:py-16 lg:px-24 lg:py-20">
        <div className="flex flex-wrap items-center justify-between gap-8 max-sm:justify-center">
          <div className="max-sm:text-center">
            <h2 id="cta-heading" className="display text-5xl!">Ready for something delicious?</h2>
            <p className="mt-5 max-w-md text-lg text-ink/80">
              Look through the menu, pick what you want and send it to us. We confirm everything with you.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 max-sm:w-full max-sm:justify-center">
            <Link href="/menu" className="h-fit rounded-sm bg-inverse px-6 py-3 font-semibold text-on-inverse transition-colors hover:bg-accent hover:text-white">
              Explore menu
            </Link>
            {whatsappUrl ? (
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={secondary}>Chat with us</a>
            ) : (
              <Link href="/contact" className={secondary}>Contact us</Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
