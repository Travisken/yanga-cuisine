import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/header";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="contour-bg flex min-h-[100svh] flex-col items-center justify-center px-[var(--page-pad)] pt-28 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-text">Error 404</p>
        <h1 className="display mt-4">Lost your way?</h1>
        <p className="mt-5 max-w-md text-lg text-muted">That page does not exist, but the food does. Head back to the menu or the homepage.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/menu" className="rounded-sm bg-accent px-6 py-3.5 font-semibold text-white transition-colors hover:bg-inverse hover:text-on-inverse">View the menu</Link>
          <Link href="/" className="rounded-sm border border-ink/50 px-6 py-3.5 font-semibold transition-colors hover:bg-inverse hover:text-on-inverse">Go home</Link>
        </div>
      </main>
    </>
  );
}
