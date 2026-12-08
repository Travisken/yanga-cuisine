
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MessageCircle,
  Truck,
  UtensilsCrossed,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    icon: UtensilsCrossed,
    title: "Pick your dish",
    description:
      "Browse the menu, choose your size or option and how many you want.",
  },
  {
    icon: MessageCircle,
    title: "Send it on WhatsApp",
    description:
      "One tap opens WhatsApp with your order already written for you.",
  },
  {
    icon: Truck,
    title: "We confirm and deliver",
    description:
      "A real person confirms availability, price and delivery before anything is final.",
  },
];

// SVG coordinate system
const VB_W = 1000;
const VB_H = 420;

// Positions of the three timeline dots
const dotPositions = [
  { x: 190, y: 335 },
  { x: 520, y: 245 },
  { x: 755, y: 105 },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const desktopCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileCardRefs = useRef<(HTMLLIElement | null)[]>([]);

  const headingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const trigger = {
        trigger: sectionRef.current,
        start: "top 65%",
        once: true,
      };

      // Heading animation
      gsap.from(headingRef.current?.children ?? [], {
        y: 24,
        // opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });

      // Draw the SVG connector
      if (pathRef.current) {
        const length = pathRef.current.getTotalLength();

        gsap.set(pathRef.current, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });

        gsap.to(pathRef.current, {
          strokeDashoffset: 0,
          duration: 1.8,
          ease: "power2.inOut",
          scrollTrigger: trigger,
        });
      }

      // Animate timeline dots
      const dots = dotRefs.current.filter(Boolean);

      if (dots.length) {
        gsap.from(dots, {
          scale: 0,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(3)",
          stagger: 0.4,
          delay: 0.3,
          scrollTrigger: trigger,
        });
      }

      // Animate desktop and mobile cards
      const cards = [
        ...desktopCardRefs.current,
        ...mobileCardRefs.current,
      ];

      cards.forEach((card, i) => {
        if (!card) return;

        gsap.from(card, {
          y: 30,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          delay: 0.4 + (i % steps.length) * 0.35,
          scrollTrigger: trigger,
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="how-heading"
      className="
        cv-auto relative overflow-hidden
        bg-alt
        px-[var(--page-pad)]
        py-[var(--section-y)]
      "
    >
      {/* Ambient background decoration */}
      <div
        aria-hidden
        className="
          pointer-events-none absolute
          -right-20 top-10
          hidden size-[420px]
          rounded-full
          bg-accent opacity-[0.05]
          lg:block
        "
      />

      <div className="relative mx-auto max-w-[var(--container)]">

        {/* ---------- Heading ---------- */}
        <div
          ref={headingRef}
          className="relative z-10 max-w-[400px]"
        >
          <p className="mb-3 text-sm font-medium tracking-widest text-accent-text">
            ORDERING MADE EASY
          </p>

          <h2
            id="how-heading"
            className="
              mb-4 text-3xl font-semibold
              leading-tight tracking-tight
              sm:text-5xl
            "
          >
            How it works,
            from menu to doorstep
          </h2>

          <p className="mb-5 max-w-[350px] text-sm leading-relaxed text-muted sm:text-base">
            Three quick steps, with a real person checking every order before it is final.
          </p>

          <Link
            href="/menu"
            className="
              inline-flex items-center justify-center
              rounded-sm 
              bg-brand
              px-7 py-3
              text-sm font-semibold text-white
              shadow-sm
              transition-all duration-200
              hover:scale-[1.03]
              hover:shadow-md
              active:scale-95
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-accent
            "
          >
            Start your order
          </Link>
        </div>

        {/* ---------- Desktop / Tablet Timeline ---------- */}
        <div
          className="
            relative hidden
            md:-mt-60 md:block
          "
          style={{ height: VB_H }}
        >
          {/* Wavy SVG connector */}
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            className="
              pointer-events-none
              absolute inset-0
              h-full w-full
              text-accent
            "
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              ref={pathRef}
              d="
                M85,285
                C125,310 155,335 190,335
                C260,335 285,240 380,240
                C430,240 465,245 520,245
                C610,245 650,105 755,105
                C780,105 800,110 830,110
              "
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          {/* Timeline steps */}
          {steps.map(({ icon: Icon, title, description }, i) => {
            const { x, y } = dotPositions[i];

            const left = `${(x / VB_W) * 100}%`;
            const top = `${(y / VB_H) * 100}%`;

            return (
              <div key={title}>

                {/* Timeline dot */}
                <span
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  aria-hidden
                  className="
                    absolute z-20
                    size-10
                    -translate-x-1/2
                    -translate-y-1/2
                    rounded-md!
                    border-[10px]
                    border-alt
                    bg-brand
                    shadow-none!
                  "
                  style={{ left, top }}
                />

                {/* Step card */}
                <div
                  ref={(el) => {
                    desktopCardRefs.current[i] = el;
                  }}
                  className="
                    absolute z-10
                    w-[190px]
                    lg:w-[220px]
                  "
                  style={{
                    left,
                    top,
                    marginLeft: -20,
                    paddingTop: 28,
                  }}
                >
                  {/* Decorative background icon */}
                  <Icon
                    aria-hidden
                    strokeWidth={1.5}
                    className="
                      pointer-events-none
                      absolute -right-3 -top-1
                      -z-0
                      size-16
                      text-muted
                      opacity-[0.12]
                      lg:size-20
                    "
                  />

                  <h3 className="relative mb-1.5 text-xl font-bold">
                    {title}
                  </h3>

                  <p className="relative text-md leading-[1.8] text-muted">
                    {description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- Mobile Timeline ---------- */}
        <div className="relative mt-14 md:hidden">

          {/* Vertical connector */}
          <div
            aria-hidden
            className="
              absolute bottom-0 left-[13px]
              top-0 w-[2px]
              bg-accent
            "
          />

          <ol className="space-y-10">
            {steps.map(({ icon: Icon, title, description }, i) => (
              <li
                key={title}
                ref={(el) => {
                  mobileCardRefs.current[i] = el;
                }}
                className="relative pl-10"
              >
                {/* Timeline dot */}
                <span
                  aria-hidden
                  className="
                    absolute left-0 top-0.5
                    flex size-7
                    items-center justify-center
                    rounded-full
                    border-4 border-alt
                    bg-line shadow
                  "
                />

                {/* Decorative icon */}
                <Icon
                  aria-hidden
                  strokeWidth={1.5}
                  className="
                    pointer-events-none
                    absolute right-0 top-0
                    size-16
                    text-muted opacity-25
                  "
                />

                <h3 className="relative mb-1.5 text-base font-bold">
                  {title}
                </h3>

                <p className="relative max-w-[85%] text-sm leading-relaxed text-muted">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </div>

      </div>
    </section>
  );
}
