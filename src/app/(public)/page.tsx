import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { restaurantJsonLd } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site-url";
import { Hero } from "@/components/home/hero";
import { BrandIntro } from "@/components/home/brand-intro";
import { BestSellers } from "@/components/home/best-sellers";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { GalleryPreview } from "@/components/home/gallery-preview";
import { Testimonials } from "@/components/home/testimonials";
import { PromoBanner } from "@/components/home/promo-banner";
import { OrderCta } from "@/components/home/order-cta";
import { getCategories, getGallery, getHomepage, getProducts, getSettings, getTestimonials } from "@/services/content";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [settings, categories, products, home, gallery, testimonials] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts(),
    getHomepage(),
    getGallery(),
    getTestimonials(),
  ]);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, "Hello Yanga Cuisine, I would like to place an order.");

  return (
    <>
      <JsonLd data={restaurantJsonLd(settings, siteUrl())} />
      <Hero
        headline={home.heroHeadline}
        description={home.heroDescription || settings.description}
        primaryLabel={home.heroPrimaryLabel}
        secondaryLabel={home.heroSecondaryLabel}
        imageUrl={home.heroImageUrl}
        imageAlt={home.heroImageAlt}
        whatsappUrl={whatsappUrl}
      />
      <BrandIntro heading={home.introHeading} body={home.introBody} imageUrl={home.introImageUrl} />
      <BestSellers products={products} whatsappNumber={settings.whatsappNumber} />
      <CategoryShowcase categories={categories} />
      <GalleryPreview items={gallery} />
      <PromoBanner content={home} />
      <Testimonials items={testimonials} />
      <OrderCta whatsappUrl={whatsappUrl} />
    </>
  );
}
