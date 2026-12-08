"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// The animation engine is fetched after the page is interactive, not as part of it.
const loadFeatures = () => import("./features").then((m) => m.default);

/** Wrap any section that uses `m.*` components from "motion/react-m". Respects the "reduce motion" setting. */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
