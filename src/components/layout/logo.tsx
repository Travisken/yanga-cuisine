import { cn } from "@/lib/utils";

/**
 * Wordmark. Two files are used so it reads on both themes (CSS shows the right one, see globals.css):
 *   public/brand/logo.svg        white wordmark, for dark backgrounds
 *   public/brand/logo-light.svg  oxblood wordmark, for light backgrounds
 * The original is a provisional trace of the Instagram wordmark. When the owner supplies the real
 * artwork, replace both files (same filenames) and nothing else needs to change.
 * Plain <img> on purpose: SVGs gain nothing from the image optimiser and this avoids an extra request hop.
 */
export function Logo({ className }: { className?: string }) {
  const size = { width: 676, height: 252 } as const;
  const base = cn("h-12 w-auto", className);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.svg" alt="Yanga Cuisine" {...size} decoding="async" fetchPriority="high" className={cn("logo-on-dark", base)} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-light.svg" alt="Yanga Cuisine" {...size} decoding="async" loading="lazy" className={cn("logo-on-light", base)} />
    </>
  );
}
