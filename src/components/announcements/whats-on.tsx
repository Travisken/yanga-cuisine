
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  Tag,
  Sparkles,
} from "lucide-react";

import { useLiveAnnouncements } from "./use-live-announcements";
import { formatEventDate, resolveCta, typeMeta } from "@/lib/announcements";
import type { Announcement } from "@/types";

const onHome = (a: Announcement) => a.showOnHome;

interface WhatsOnProps {
  items: Announcement[];
  generatedAt: number;
  whatsappNumber: string;
}

const button =
  "group inline-flex items-center justify-center gap-3 self-start rounded-sm bg-accent px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-inverse hover:text-on-inverse";

function DecorativeLines({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 700 500"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute ${className}`}
    >
      <g stroke="currentColor" strokeWidth="0.8">
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={`line-${i}`}
            d={`M ${250 + i * 34} -30 Q ${80 + i * 45} 220 ${250 + i * 34} 530`}
            opacity={0.13 + (i % 3) * 0.035}
          />
        ))}

        {Array.from({ length: 9 }, (_, i) => (
          <circle
            key={`circle-${i}`}
            cx="570"
            cy="80"
            r={65 + i * 24}
            opacity="0.12"
          />
        ))}
      </g>
    </svg>
  );
}

function EventDetails({ announcement }: { announcement: Announcement }) {
  const when = formatEventDate(announcement.eventAt);

  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
      {when && (
        <li className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0 text-accent-text" aria-hidden />
          {when}
        </li>
      )}

      {announcement.venue && (
        <li className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-accent-text" aria-hidden />
          {announcement.venue}
        </li>
      )}

      {announcement.priceNote && (
        <li className="flex items-center gap-2">
          <Tag className="size-4 shrink-0 text-accent-text" aria-hidden />
          {announcement.priceNote}
        </li>
      )}
    </ul>
  );
}

function EventCta({ announcement, whatsappNumber }: {
  announcement: Announcement;
  whatsappNumber: string;
}) {
  const cta = resolveCta(announcement, whatsappNumber);

  if (!cta) return null;

  const content = (
    <>
      {cta.label}
      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
    </>
  );

  if (cta.external) {
    return (
      <a
        href={cta.href}
        target="_blank"
        rel="noopener noreferrer"
        className={button}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={cta.href} className={button}>
      {content}
    </Link>
  );
}

/** Premium featured layout for a single homepage announcement. */
function FeaturedEvent({
  announcement,
  whatsappNumber,
}: {
  announcement: Announcement;
  whatsappNumber: string;
}) {
  return (
    <article className="group relative isolate overflow-hidden rounded-lg border border-line bg-surface shadow-sm transition-shadow duration-500 hover:shadow-xl">
      {/* Decorative background artwork */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden text-accent">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent" />
        <DecorativeLines className="-right-28 -top-24 h-[650px] w-[700px] opacity-70" />
        <div className="absolute -right-24 -top-24 size-96 rounded-full border border-accent/10" />
        <div className="absolute -right-12 -top-12 size-72 rounded-full border border-accent/10" />
      </div>

      <div className="grid md:grid-cols-[1.05fr_0.95fr]">
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center gap-6 p-7 sm:p-10 md:p-12 lg:p-16">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-accent/10 text-accent-text">
              <Sparkles className="size-4" />
            </span>

            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-text">
              Featured at Yanga
            </span>
          </div>

          <div className="space-y-4">
            <span className="inline-flex rounded-sm bg-accent px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white">
              {typeMeta[announcement.type].label}
            </span>

            <h3 className="max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {announcement.title}
            </h3>

            {announcement.message && (
              <p className="max-w-lg text-base leading-7 text-muted sm:text-lg">
                {announcement.message}
              </p>
            )}
          </div>

          <EventDetails announcement={announcement} />

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <EventCta
              announcement={announcement}
              whatsappNumber={whatsappNumber}
            />
          </div>

          <span className="absolute bottom-5 right-8 select-none text-7xl font-black tracking-tighter text-accent/[0.07] sm:text-9xl">
            Y.
          </span>
        </div>

        {/* Image */}
        <div className="relative min-h-72 overflow-hidden bg-alt md:min-h-[520px]">
          {announcement.imageUrl ? (
            <Image
              src={announcement.imageUrl}
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 48vw, 100vw"
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent/20 via-surface to-alt">
              <DecorativeLines className="inset-0 h-full w-full text-accent" />
              <span className="relative text-8xl font-black tracking-tighter text-accent/20">
                Y.
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          
        </div>
      </div>
    </article>
  );
}

/** Standard announcement card for two or more events. */
function EventCard({
  announcement,
  whatsappNumber,
  index,
}: {
  announcement: Announcement;
  whatsappNumber: string;
  index: number;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-alt">
        {announcement.imageUrl ? (
          <Image
            src={announcement.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent/15 via-surface to-alt">
            <DecorativeLines className="inset-0 h-full w-full text-accent" />
            <span className="relative text-7xl font-black text-accent/20">
              Y.
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-70" />

        <span className="absolute left-5 top-5 rounded-sm bg-accent px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-white">
          {typeMeta[announcement.type].label}
        </span>

        <span className="absolute bottom-4 right-5 text-sm font-semibold tracking-widest text-white/70">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-4 p-6 sm:p-7">
        <h3 className="text-2xl font-bold leading-tight tracking-tight transition-colors group-hover:text-accent-text">
          {announcement.title}
        </h3>

        {announcement.message && (
          <p className="line-clamp-3 text-sm leading-6 text-muted">
            {announcement.message}
          </p>
        )}

        <div className="pt-1">
          <EventDetails announcement={announcement} />
        </div>

        <div className="mt-auto pt-4">
          <EventCta
            announcement={announcement}
            whatsappNumber={whatsappNumber}
          />
        </div>
      </div>
    </article>
  );
}

/** Homepage section for admin-selected live announcements. */
export function WhatsOn({
  items,
  generatedAt,
  whatsappNumber,
}: WhatsOnProps) {
  const live = useLiveAnnouncements(items, generatedAt, onHome);
  const [activePage, setActivePage] = useState(0);

  const PAGE_SIZE = 2;
  const totalPages = Math.ceil(live.length / PAGE_SIZE);
  const currentPage = Math.min(activePage, Math.max(0, totalPages - 1));

  const visibleItems = live.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE
  );

  if (live.length === 0) return null;

  return (
    <section
      className="relative isolate overflow-hidden px-[var(--page-pad)] py-[var(--section-y)]"
      aria-labelledby="whats-on-heading"
    >
      {/* Section background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden text-accent">
        <DecorativeLines className="-right-64 -top-48 h-[650px] w-[750px] opacity-30" />
        <div className="absolute -left-40 top-1/3 size-80 rounded-full bg-accent/[0.035] blur-3xl" />
      </div>

      <div className="mx-auto max-w-[var(--container)]">
        {/* Section heading */}
        <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-9 bg-accent" />
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent-text">
                Happening at Yanga
              </p>
            </div>

            <h2
              id="whats-on-heading"
              className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
            >
              What&rsquo;s <span className="text-accent-text">on.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-muted sm:text-base">
            From special offers to exciting events, there&apos;s always
            something happening. Find out what&apos;s coming up.
          </p>
        </div>

        {/* Single announcement gets the featured layout */}
        {live.length === 1 ? (
          <FeaturedEvent
            announcement={live[0]}
            whatsappNumber={whatsappNumber}
          />
        ) : (
          <>
            {/* Announcement cards */}
            <div
              className={`grid gap-6 ${
                visibleItems.length === 1
                  ? "md:grid-cols-2"
                  : "md:grid-cols-2"
              }`}
            >
              {visibleItems.map((announcement) => (
                <EventCard
                  key={announcement.id}
                  announcement={announcement}
                  whatsappNumber={whatsappNumber}
                  index={live.indexOf(announcement)}
                />
              ))}
            </div>

            {/* Event navigation */}
            {live.length > 2 && (
              <div className="mt-9 flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                {/* Clickable event menu */}
                <div className="flex min-w-0 flex-col gap-3">
                  <span className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-muted">
                    Explore announcements
                  </span>

                  <div
                    className="flex flex-wrap gap-2"
                    aria-label="Choose an announcement page"
                  >
                    {Array.from({ length: totalPages }, (_, page) => {
                      const pageItems = live.slice(
                        page * PAGE_SIZE,
                        page * PAGE_SIZE + PAGE_SIZE
                      );

                      const first = pageItems[0];

                      return (
                        <button
                          key={first.id}
                          type="button"
                          onClick={() => setActivePage(page)}
                          aria-current={currentPage === page ? "page" : undefined}
                          aria-label={`Show announcements ${page * PAGE_SIZE + 1} to ${page * PAGE_SIZE + pageItems.length}`}
                          className={`rounded-sm border px-4 py-2.5 text-xs font-semibold transition-all duration-300 ${
                            currentPage === page
                              ? "border-accent bg-accent text-white"
                              : "border-line bg-surface text-muted hover:border-accent hover:text-accent-text"
                          }`}
                        >
                          {String(page + 1).padStart(2, "0")}
                          <span className="ml-2 hidden sm:inline">
                            {first.title.length > 19
                              ? `${first.title.slice(0, 19)}…`
                              : first.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Previous / next */}
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <span className="text-xs font-medium tabular-nums text-muted">
                    <span className="text-foreground">
                      {String(currentPage + 1).padStart(2, "0")}
                    </span>
                    {" / "}
                    {String(totalPages).padStart(2, "0")}
                  </span>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActivePage((page) => Math.max(0, page - 1))
                      }
                      disabled={currentPage === 0}
                      aria-label="Previous announcements"
                      className="flex size-11 items-center justify-center rounded-sm border border-line transition-all hover:border-accent hover:bg-accent hover:text-white disabled:pointer-events-none disabled:opacity-30"
                    >
                      <ArrowLeft className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActivePage((page) =>
                          Math.min(totalPages - 1, page + 1)
                        )
                      }
                      disabled={currentPage === totalPages - 1}
                      aria-label="Next announcements"
                      className="flex size-11 items-center justify-center rounded-sm border border-line transition-all hover:border-accent hover:bg-accent hover:text-white disabled:pointer-events-none disabled:opacity-30"
                    >
                      <ArrowRight className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
