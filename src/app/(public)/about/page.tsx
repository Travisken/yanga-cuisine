import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OrderCta } from "@/components/home/order-cta";
import { WhyUs } from "@/components/about/why-us";
import { WhatWeServe } from "@/components/about/what-we-serve";
import { Values } from "@/components/about/values";
import { AdaptiveVideo } from "@/components/ui/adaptive-video";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site-url";
import { getCategories, getProducts, getSettings } from "@/services/content";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "About",
  description:
    "Yanga Cuisine is a food business in Yenagoa, Bayelsa State serving rice, pasta, soups, burgers, snacks and drinks.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, "Hello Yanga Cuisine, I have a question.");

  const groups = categories
    .filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((category) => ({ category, count: products.filter((p) => p.isActive && p.categoryId === category.id).length }))
    .filter((g) => g.count > 0);
  const dishCount = groups.reduce((sum, g) => sum + g.count, 0);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }], siteUrl())} />
      <section className="contour-bg relative isolate overflow-hidden">
        <div className="mx-auto grid min-h-[650px] max-w-[1440px] items-center px-[var(--page-pad)] pb-16 pt-32 md:grid-cols-2 md:gap-4 md:pb-24 lg:min-h-[740px]">
          <div className="relative z-20 max-w-xl max-sm:pb-8">
            <h1 className="anim-rise text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
              Good food.
              <br />
              <span className="text-accent-text">Good mood.</span>
              <br />
              Every time.
            </h1>

            <p className="anim-rise mt-7 max-w-lg text-base leading-8 text-muted sm:text-lg" style={{ "--d": "150ms" } as React.CSSProperties}>
              At Yanga Cuisine, we believe every meal should be something to look forward to. From delicious rice and pasta to
              satisfying soups, burgers and snacks, we bring great taste and quality to your table.
            </p>

            <div className="anim-rise mt-9 flex flex-wrap items-center gap-4" style={{ "--d": "300ms" } as React.CSSProperties}>
              <Link
                href="/menu"
                className="group inline-flex items-center gap-3 rounded-sm bg-accent px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-inverse hover:text-on-inverse"
              >
                Explore our menu
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-sm border border-ink/50 px-7 py-4 text-sm font-semibold transition-colors hover:bg-inverse hover:text-on-inverse"
              >
                Get in touch
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-2xl md:absolute md:inset-y-0 md:right-0 md:my-auto md:flex md:h-full md:w-[52%] md:max-w-none md:items-center">
            <div className="relative w-full overflow-hidden md:h-full">
              <div className="relative aspect-[4/3] w-full overflow-hidden md:aspect-auto md:h-full [mask-image:linear-gradient(to_bottom,transparent_0%,black_8%,black_88%,transparent_100%)] md:[mask-image:linear-gradient(to_right,transparent_0%,black_22%,black_100%)]">
                <AdaptiveVideo
                  src="/brand/about.mp4"
                  poster="/brand/about.jpg"
                  label="Yanga Cuisine food and kitchen video"
                  priority
                  sizes="(min-width:768px) 52vw, 100vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhatWeServe categories={groups} dishCount={dishCount} />
      <WhyUs dishCount={dishCount} categoryNames={groups.map((g) => g.category.name)} />
      <Values />
      <OrderCta whatsappUrl={whatsappUrl} />
    </>
  );
}
