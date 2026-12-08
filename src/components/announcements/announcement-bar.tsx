"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLiveAnnouncements } from "./use-live-announcements";
import { usePrefersReducedMotion } from "@/lib/use-media-preferences";
import { BAR_DISMISS_KEY, barSignature, formatEventDate, resolveCta, typeMeta } from "@/lib/announcements";
import type { Announcement } from "@/types";

const onBar = (a: Announcement) => a.showInBar;

interface AnnouncementBarProps {
  items: Announcement[];
  generatedAt: number;
  whatsappNumber: string;
}

/** Slim, dismissible strip at the very top of the site. Several banners take turns. */
export function AnnouncementBar({ items, generatedAt, whatsappNumber }: AnnouncementBarProps) {
  const live = useLiveAnnouncements(items, generatedAt, onBar);
  const reduce = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [closed, setClosed] = useState(false);

  const count = live.length;
  const rotating = count > 1 && !reduce && !paused;

  useEffect(() => {
    if (!rotating) return;
    const id = window.setInterval(() => setIndex((i) => i + 1), 7000);
    return () => window.clearInterval(id);
  }, [rotating, count]);

  if (closed || count === 0) return null;
  const a = live[((index % count) + count) % count];
  const cta = resolveCta(a, whatsappNumber);
  const when = formatEventDate(a.eventAt);

  function dismiss() {
    try {
      window.localStorage.setItem(BAR_DISMISS_KEY, barSignature(items));
    } catch {
      /* private mode: hidden for this visit only */
    }
    document.documentElement.setAttribute("data-announce-hidden", "");
    setClosed(true);
    window.dispatchEvent(new Event("resize"));
  }

  const link = "ml-1 shrink-0 font-bold underline underline-offset-4 hover:no-underline";
  const step = (d: number) => setIndex((i) => i + d);

  return (
    <div
      data-announce-bar
      data-theme="dark"
      role="region"
      aria-label="Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative z-50 flex h-9 items-center justify-center gap-2 bg-accent px-10 text-xs text-white sm:text-sm"
    >
      {count > 1 && (
        <button type="button" aria-label="Previous announcement" onClick={() => step(-1)} className="absolute left-1 hidden rounded-full p-1.5 hover:bg-white/15 sm:block">
          <ChevronLeft className="size-4" aria-hidden />
        </button>
      )}
      <p key={a.id} className="flex min-w-0 items-center gap-2" style={{ animation: "fade-in 400ms ease-out" }} aria-live={rotating ? "off" : "polite"}>
        <span className="hidden shrink-0 rounded-sm bg-white/20 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider sm:inline">{typeMeta[a.type].label}</span>
        <span className="truncate font-semibold">{a.title}</span>
        {(when || a.priceNote) && <span className="hidden shrink-0 opacity-90 md:inline">· {[when, a.priceNote].filter(Boolean).join(" · ")}</span>}
        {cta &&
          (cta.external ? (
            <a href={cta.href} target="_blank" rel="noopener noreferrer" className={link}>{cta.label}</a>
          ) : (
            <Link href={cta.href} className={link}>{cta.label}</Link>
          ))}
      </p>
      {count > 1 && (
        <button type="button" aria-label="Next announcement" onClick={() => step(1)} className="absolute right-8 hidden rounded-full p-1.5 hover:bg-white/15 sm:block">
          <ChevronRight className="size-4" aria-hidden />
        </button>
      )}
      <button type="button" aria-label="Dismiss announcements" onClick={dismiss} className="absolute right-1 rounded-full p-1.5 hover:bg-white/15">
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
