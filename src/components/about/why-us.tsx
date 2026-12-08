"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { MotionRoot } from "@/components/motion/motion-root";
import { AdaptiveVideo } from "@/components/ui/adaptive-video";
import { expectSection, type ExpectMedia } from "@/config/expect";
import { cn } from "@/lib/utils";

interface WhyUsProps {
  dishCount: number;
  categoryNames: string[];
}

const ease = [0.22, 1, 0.36, 1] as const;
const fill = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (m, key: string) => vars[key] ?? m);

function categoryPhrase(names: string[]): string {
  if (names.length === 0) return "A wide menu";
  const shown = names.slice(0, 4).map((n) => n.toLowerCase());
  const list = shown.join(", ") + (names.length > shown.length ? " and more" : "");
  return list.charAt(0).toUpperCase() + list.slice(1);
}

/** Hand-drawn style arrow, pointing right by default. Only shown beside the big frame (lg and up). */
function Arrow({ flipX, flipY, active, className }: { flipX?: boolean; flipY?: boolean; active: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn(
        "hidden h-8 w-16 transition-colors duration-300 lg:block",
        active ? "text-accent-text" : "text-ink/40",
        flipX && "-scale-x-100",
        flipY && "-scale-y-100",
        flipX && flipY && "scale-[-1]",
        className,
      )}
    >
      <path d="M3 26C18 4 40 2 58 14" />
      <path d="M49 7l9 7-10 5" />
    </svg>
  );
}

/** One layer of the big frame. Images stay mounted (so they are ready to fade in); only the active video plays. */
function MediaLayer({ media, active }: { media: ExpectMedia; active: boolean }) {
  const zoomStyle = { transform: `scale(${media.zoom ?? 1})`, transformOrigin: media.position ?? "50% 50%" };
  const objectPosition = { objectPosition: media.position ?? "50% 50%" };

  return (
    <m.div
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.45, ease }}
      aria-hidden={!active}
      className="absolute inset-0"
      style={{ pointerEvents: active ? "auto" : "none" }}
    >
      <div className="absolute inset-0 transition-transform duration-700" style={zoomStyle}>
        {media.type === "video" ? (
          <AdaptiveVideo
            src={media.src}
            poster={media.poster}
            label={media.alt}
            active={active}
            sizes="(min-width:1280px) 38rem, 100vw"
            objectPosition={media.position}
          />
        ) : (
          <Image
            src={media.src}
            alt={media.alt}
            fill
            sizes="(min-width:1536px) 42rem, (min-width:1280px) 38rem, (min-width:1024px) 28rem, 100vw"
            className="object-cover"
            style={objectPosition}
          />
        )}
      </div>
    </m.div>
  );
}

interface CalloutProps {
  index: number;
  title: string;
  text: string;
  side: "left" | "right";
  active: boolean;
  placement: string;
  onSelect: (index: number) => void;
}

function Callout({ index, title, text, side, active, placement, onSelect }: CalloutProps) {
  const left = side === "left";
  return (
    <div className={cn("reveal", placement)}>
      <button
        type="button"
        aria-pressed={active}
        onMouseEnter={() => onSelect(index)}
        onFocus={() => onSelect(index)}
        onClick={() => onSelect(index)}
        className={cn(
          "group flex w-full flex-col gap-2 border-l-2 pl-4 text-left transition-colors duration-300 lg:border-l-0 lg:pl-0",
          left ? "lg:items-end lg:text-right" : "lg:items-start lg:text-left",
          active ? "border-accent-text" : "border-line",
        )}
      >
        {!left && <Arrow flipX active={active} className="mb-1" />}
        <span
          className={cn(
            "block text-3xl font-extrabold leading-none tracking-tight transition-colors duration-300 md:text-4xl",
            active ? "text-accent-text" : "text-accent-text/75",
          )}
        >
          {title}
        </span>
        <span className={cn("block max-w-[18rem] text-sm leading-relaxed transition-colors duration-300", active ? "text-ink" : "text-muted")}>
          {text}
        </span>
        {left && <Arrow flipY active={active} className="mt-1" />}
      </button>
    </div>
  );
}

// Where each callout sits on large screens: left column top/bottom, right column top/bottom.
const placements = [
  "lg:col-start-1 lg:row-start-1 lg:self-start lg:pt-4",
  "lg:col-start-1 lg:row-start-2 lg:self-end lg:pb-4",
  "lg:col-start-3 lg:row-start-1 lg:self-start lg:pt-4",
  "lg:col-start-3 lg:row-start-2 lg:self-end lg:pb-4",
];

export function WhyUs({ dishCount, categoryNames }: WhyUsProps) {
  const [active, setActive] = useState(0);

  const vars = { dishes: String(dishCount), categories: categoryPhrase(categoryNames) };
  const items = expectSection.items.map((i) => ({ ...i, title: fill(i.title, vars), text: fill(i.text, vars) }));
  const current = items[active].media;

  return (
    <MotionRoot>
      <section className="cv-auto bg-main px-[var(--page-pad)] py-[var(--section-y)]" aria-labelledby="why-heading">
        <div className="mx-auto max-w-[90rem]">
          <h2 id="why-heading" className="max-w-4xl text-4xl font-extrabold uppercase leading-[0.92] tracking-tight sm:text-5xl md:text-7xl">
            {expectSection.heading}
          </h2>
          <p className="mt-6 max-w-md text-lg text-muted">{expectSection.intro}</p>

          <div
            role="group"
            aria-label="What to expect from Yanga Cuisine"
            className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)_minmax(0,1fr)] lg:grid-rows-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,38rem)_minmax(0,1fr)] xl:gap-x-14 2xl:grid-cols-[minmax(0,1fr)_minmax(0,42rem)_minmax(0,1fr)]"
          >
            <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border-8 border-frame bg-alt shadow-2xl shadow-black/50 sm:col-span-2 sm:aspect-[16/10] lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-[4/3] xl:aspect-[5/4]">
              {items.map((item, i) => (
                <MediaLayer key={item.title} media={item.media} active={i === active} />
              ))}
              <AnimatePresence mode="wait" initial={false}>
                {current.caption && (
                  <m.figcaption
                    key={active}
                    initial={{ opacity: 0, y: 8, rotate: -3 }}
                    animate={{ opacity: 1, y: 0, rotate: -3 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-main/90 px-4 py-1.5 text-xs font-bold text-ink"
                  >
                    {current.caption}
                  </m.figcaption>
                )}
              </AnimatePresence>
              <p className="sr-only" aria-live="polite">{current.alt}</p>
            </figure>

            {items.map((item, i) => (
              <Callout
                key={item.title}
                index={i}
                title={item.title}
                text={item.text}
                side={i < 2 ? "left" : "right"}
                active={i === active}
                placement={placements[i]}
                onSelect={setActive}
              />
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-muted lg:hidden">Tap an item to change the picture.</p>
        </div>
      </section>
    </MotionRoot>
  );
}