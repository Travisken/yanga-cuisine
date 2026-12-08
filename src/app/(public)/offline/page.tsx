import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "You are offline", robots: { index: false, follow: false } };

/** Shown by the service worker (public/sw.js) when a page is not available without a connection. */
export default function OfflinePage() {
  return (
    <div className="contour-bg flex min-h-[80svh] flex-col items-center justify-center px-[var(--page-pad)] pt-28 text-center">
      <h1 className="display">No signal</h1>
      <p className="mt-5 max-w-md text-lg text-muted">
        We cannot reach the internet right now. Pages you already opened still work. Check your connection and try again.
      </p>
      <Link href="/" className="mt-8 rounded-sm bg-accent px-6 py-3.5 font-semibold text-white">Try again</Link>
    </div>
  );
}
