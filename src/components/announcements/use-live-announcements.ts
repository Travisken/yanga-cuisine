"use client";

import { useMemo, useSyncExternalStore } from "react";
import { isLive } from "@/lib/announcements";
import type { Announcement } from "@/types";

const subscribe = (callback: () => void) => {
  const id = window.setInterval(callback, 60_000);
  return () => window.clearInterval(id);
};

/**
 * Applies each banner's start and end time using the visitor's clock.
 * The first render uses `generatedAt` (when the server read the list) so server and browser match,
 * then the real time takes over and banners appear or disappear on schedule, even on a cached page.
 */
export function useLiveAnnouncements(items: Announcement[], generatedAt: number, filter?: (a: Announcement) => boolean): Announcement[] {
  const now = useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 60_000) * 60_000, () => generatedAt);
  return useMemo(() => items.filter((a) => isLive(a, now) && (!filter || filter(a))), [items, now, filter]);
}
