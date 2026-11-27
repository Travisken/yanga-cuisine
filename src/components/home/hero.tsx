"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";

interface HeroProps {
  headline: string;
  description: string;
  primaryLabel: string;
  secondaryLabel: string;
  imageUrl: string;
  imageAlt: string;
  whatsappUrl: string | null;
}

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ headline, description, primaryLabel, secondaryLabel, imageUrl, imageAlt, whatsappUrl }: HeroProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section className="contour-bg overflow-hidden pt-24 md:pt-0">
        <div className="mx-auto grid min-h-[100svh] max-w-[var(--container)] items-center gap-8 px-[var(--page-pad)] pb-12 md:grid-cols-[1.05fr_1fr] md:gap-4 md:pb-0 md:pt-28">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, ease }}
            className="order-first mx-auto aspect-square w-[min(78vw,30rem)] md:order-last md:w-[min(46vw,40rem)] md:translate-x-[8%]"
          >
            <div className="relative size-full overflow-hidden rounded-full border-[10px] border-frame shadow-2xl shadow-black/50">
              <Image
                src={imageUrl || "/brand/hero-plate.jpg"}
                alt={imageAlt}
                fill
                priority
                sizes="(min-width:768px) 46vw, 78vw"
                className="object-cover"
              />
            </div>
          </motion.div>

          <div>
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.1 }}
              className="display"
            >
              {headline.split("\n").map((line, i, all) => (
                <span key={i}>
                  {line}
                  {i < all.length - 1 && <br />}
                </span>
              ))}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.25 }}
              className="mt-6 max-w-md text-lg text-muted"
            >
              {description}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease, delay: 0.4 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link
                href="/menu"
                className="rounded-sm bg-accent px-6 py-3.5 font-semibold text-white transition-colors hover:bg-ink hover:text-brand"
              >
                {primaryLabel}
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm border border-ink/60 px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-ink hover:text-brand"
                >
                  {secondaryLabel}
                </a>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
