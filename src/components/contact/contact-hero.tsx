"use client";

import Link from "next/link";
import { AdaptiveVideo } from "@/components/ui/adaptive-video";
import { Sparkle } from "lucide-react";

interface ContactHeroProps {
  title: string;
  videoSrc: string;
  poster: string;
}

/** Banner with a looping background video. Decorative, so it is hidden from assistive technology. */
export function ContactHero({ title, videoSrc, poster }: ContactHeroProps) {
  return (
    <section className="relative isolate overflow-hidden rounded-sm bg-alt">
      <div className="relative h-[19rem] sm:h-[23rem] lg:h-[28rem]">
        <AdaptiveVideo src={videoSrc} poster={poster} priority sizes="(min-width:1440px) 90rem, 100vw" className="absolute inset-0" />
        {/* Keeps the white title readable on any footage */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/25" aria-hidden />

        <div className="absolute bottom-7 left-6 sm:bottom-10 sm:left-10 lg:bottom-14 lg:left-14">
          <Sparkle className="mb-3 size-6 fill-white text-white" aria-hidden />
          <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-8xl">{title}</h1>
        </div>

        <span
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rotate-180 select-none text-[clamp(4rem,9vw,8rem)] font-bold uppercase leading-none text-transparent md:block"
          style={{ writingMode: "vertical-rl", WebkitTextStroke: "1.5px rgb(255 255 255 / 0.5)" }}
        >
          {title}
        </span>

        {/* Breadcrumb in a notch cut into the corner */}
        <nav aria-label="Breadcrumb" className="absolute bottom-0 right-0 rounded-tl-2xl bg-main px-5 py-3 text-sm md:px-7">
          <ol className="flex items-center gap-2">
            <li><Link href="/" className="text-muted hover:text-ink">Home</Link></li>
            <li aria-hidden className="text-muted">/</li>
            <li aria-current="page" className="font-medium text-ink">{title}</li>
          </ol>
        </nav>
      </div>
    </section>
  );
}
