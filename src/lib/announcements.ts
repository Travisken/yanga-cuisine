import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Announcement, AnnouncementType } from "@/types";

/**
 * Pure helpers shared by the admin form, the server and the public banners.
 * Dates the admin types are Nigerian time (West Africa Time, UTC+1, no daylight saving) and are stored as ISO.
 */
/** localStorage key remembering which top-bar banners a visitor closed. */
export const BAR_DISMISS_KEY = "yanga-bar-dismissed";

const WAT_MS = 60 * 60 * 1000;
const HIDE_AFTER_EVENT_MS = 12 * 60 * 60 * 1000;

export const typeMeta: Record<AnnouncementType, { label: string; hint: string }> = {
  event: { label: "Event", hint: "A party, tasting or pop-up with a date" },
  tickets: { label: "Tickets", hint: "Something people buy tickets for" },
  sale: { label: "Sale", hint: "A discount, deal or special offer" },
  news: { label: "News", hint: "Anything else you want people to see" },
};

/** "2026-12-20T18:00" (typed by the admin, Nigerian time) to ISO. Empty means no date. */
export function localToIso(value: string): string | null {
  if (!value) return null;
  const ms = Date.parse(`${value}:00+01:00`);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/** ISO to the "2026-12-20T18:00" form a datetime-local input needs, in Nigerian time. */
export function isoToLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? "" : new Date(ms + WAT_MS).toISOString().slice(0, 16);
}

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Sat 20 Dec, 6:00 PM" in Nigerian time. Built by hand so the server and every browser print exactly the same text. */
export function formatEventDate(iso: string | null): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  const d = new Date(ms + WAT_MS);
  const h = d.getUTCHours();
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const min = String(d.getUTCMinutes()).padStart(2, "0");
  return `${days[d.getUTCDay()]} ${d.getUTCDate()} ${months[d.getUTCMonth()]}, ${hour12}:${min} ${h < 12 ? "AM" : "PM"}`;
}

/** Visible when active and inside its window. Events with no end time hide 12 hours after they start. */
export function isLive(a: Announcement, now: number): boolean {
  if (!a.isActive) return false;
  const start = a.startsAt ? Date.parse(a.startsAt) : -Infinity;
  const end = a.endsAt ? Date.parse(a.endsAt) : a.eventAt ? Date.parse(a.eventAt) + HIDE_AFTER_EVENT_MS : Infinity;
  return now >= start && now <= end;
}

export type AnnouncementStatus = "live" | "scheduled" | "ended" | "hidden";
export function statusOf(a: Announcement, now: number): AnnouncementStatus {
  if (!a.isActive) return "hidden";
  if (isLive(a, now)) return "live";
  return a.startsAt && now < Date.parse(a.startsAt) ? "scheduled" : "ended";
}

export interface ResolvedCta {
  label: string;
  href: string;
  external: boolean;
}

export function resolveCta(a: Announcement, whatsappNumber: string): ResolvedCta | null {
  if (a.ctaMode === "link" && a.ctaHref && a.ctaLabel) {
    return { label: a.ctaLabel, href: a.ctaHref, external: !a.ctaHref.startsWith("/") };
  }
  if (a.ctaMode === "whatsapp" && a.ctaLabel) {
    const href = buildWhatsAppUrl(whatsappNumber, `Hello Yanga Cuisine, I am interested in: ${a.title}`);
    return href ? { label: a.ctaLabel, href, external: true } : null;
  }
  return null;
}

/** Identifies the current set of top-bar banners, so a dismissed bar returns when something new is published. */
export function barSignature(items: Announcement[]): string {
  return items
    .filter((a) => a.showInBar)
    .map((a) => `${a.id}.${a.rev}`)
    .join("|");
}
