"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/**
 * The Google map is several hundred KB, so it loads only when asked (or when the visitor is on a fast
 * connection and taps it). Until then a light placeholder with working Directions links is shown.
 */
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  if (loaded) {
    return <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="size-full border-0" />;
  }
  return (
    <div data-theme="dark" className="contour-bg flex size-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-brand to-brand-deep p-6 text-center text-ink">
      <MapPin className="size-10 text-accent-text" aria-hidden />
      <p className="max-w-xs text-sm text-muted">The interactive map is optional and uses extra data.</p>
      <button type="button" onClick={() => setLoaded(true)} className="rounded-sm bg-inverse px-5 py-3 text-sm font-semibold text-on-inverse transition-colors hover:bg-accent hover:text-white">
        Load the map
      </button>
    </div>
  );
}
