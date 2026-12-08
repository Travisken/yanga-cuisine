import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { eventsJsonLd, restaurantJsonLd, websiteJsonLd } from "@/lib/structured-data";
import { siteUrl } from "@/lib/site-url";
import { Hero } from "@/components/home/hero";
import { BrandIntro } from "@/components/home/brand-intro";
import { BestSellers } from "@/components/home/best-sellers";
import { GalleryPreview } from "@/components/home/gallery-preview";
import { Testimonials } from "@/components/home/testimonials";
import { PromoBanner } from "@/components/home/promo-banner";
import { VisitUs } from "@/components/home/visit-us";
import { OrderCta } from "@/components/home/order-cta";
import { MoodPicker } from "@/components/home/mood-picker";
import { WhatsOn } from "@/components/announcements/whats-on";
import { isLive } from "@/lib/announcements";
import { getAnnouncements, getCategories, getGallery, getHomepage, getProducts, getSettings, getTestimonials } from "@/services/content";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import HowItWorks from "@/components/home/how-it-works";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [settings, categories, products, home, gallery, testimonials, { items: announcements, generatedAt }] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts(),
    getHomepage(),
    getGallery(),
    getTestimonials(),
    getAnnouncements(),
  ]);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, "Hello Yanga Cuisine, I would like to place an order.");
  const base = siteUrl();

  return (
    <>
      <JsonLd data={restaurantJsonLd(settings, base)} />
      <JsonLd data={websiteJsonLd(settings, base)} />
      {announcements.length > 0 && <JsonLd data={eventsJsonLd(announcements.filter((a) => isLive(a, generatedAt)), settings, base)} />}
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
      <WhatsOn items={announcements} generatedAt={generatedAt} whatsappNumber={settings.whatsappNumber} />
      <BestSellers products={products} whatsappNumber={settings.whatsappNumber} />
      <HowItWorks />
      <GalleryPreview items={gallery} />
      <MoodPicker categories={categories} products={products} whatsappNumber={settings.whatsappNumber} />
      <PromoBanner content={home} />
      <Testimonials items={testimonials} />
      <VisitUs settings={settings} />
      <OrderCta whatsappUrl={whatsappUrl} />
    </>
  );
}
