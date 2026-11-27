import Link from "next/link";

export function OrderCta({ whatsappUrl }: { whatsappUrl: string | null }) {
  return (
    <section
      className=" bg-brand-secondary px-(--page-pad) py-(--section-y)"
      aria-labelledby="cta-heading"
    >
      <div className="bg-brand rounded-2xl p-0! w-full">
        <section className="mx-auto rounded-sm px-6 py-10 sm:px-10 sm:py-16 lg:px-24 lg:py-20 contour-bg bg-brand-secondary w-full"> 
        <div className="mx-auto flex justify-between flex-wrap max-sm:items-center max-w-(--container) ">
          <div className="max-sm:text-center ">
            <h5 id="cta-heading" className="display text-5xl!">
              Ready for something delicious?
            </h5>
            <p className="mt-5 max-w-md text-lg text-ink/80">
              Look through the menu, pick what you want and send it to us. We
              confirm everything with you.
            </p>
          </div>
          <div className="flex flex-wrap max-sm:w-full items-center max-sm:justify-center  gap-3">
            <button className="rounded-sm bg-ink px-6 max-sm:mt-8 py-3 h-fit font-semibold text-brand transition-colors hover:bg-accent hover:text-white">
              Explore menu
            </button>
            {/* {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm border border-ink/70 px-6 py-3.5 font-semibold transition-colors hover:bg-ink hover:text-brand"
            >
              Chat with us
            </a>
          ) : (
            <Link
              href="/contact"
              className="rounded-sm border border-ink/70 px-6 py-3.5 font-semibold transition-colors hover:bg-ink hover:text-brand"
            >
              Contact us
            </Link>
          )} */}
          </div>
        </div>
      </section>
      </div>
    </section>
  );
}
