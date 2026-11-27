import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getCategories, getSettings } from "@/services/content";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:font-semibold focus:text-brand">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer settings={settings} categories={categories} />
    </>
  );
}
