import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AnnouncementBar } from "@/components/announcements/announcement-bar";
import { BAR_DISMISS_KEY, barSignature } from "@/lib/announcements";
import { getAnnouncements, getCategories, getSettings } from "@/services/content";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, { items: announcements, generatedAt }] = await Promise.all([getSettings(), getCategories(), getAnnouncements()]);
  const hasBar = announcements.some((a) => a.showInBar);
  // Runs before the bar is painted: a visitor who already dismissed this exact set of banners never sees it flash.
  const hideScript = `try{if(localStorage.getItem(${JSON.stringify(BAR_DISMISS_KEY)})===${JSON.stringify(barSignature(announcements))})document.documentElement.setAttribute("data-announce-hidden","")}catch(e){}`;

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-sm focus:bg-inverse focus:px-4 focus:py-2 focus:font-semibold focus:text-on-inverse">
        Skip to content
      </a>
      {hasBar && (
        <>
          <script dangerouslySetInnerHTML={{ __html: hideScript }} />
          <AnnouncementBar items={announcements} generatedAt={generatedAt} whatsappNumber={settings.whatsappNumber} />
        </>
      )}
      <Header barOffset={hasBar ? "2.25rem" : "0px"} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer settings={settings} categories={categories} />
    </>
  );
}
