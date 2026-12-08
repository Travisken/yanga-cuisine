"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

function subscribeMedia(query: string) {
  return (callback: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
  };
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = subscribeMedia(reducedQuery);

/** True when the visitor asked their device for less motion. Server and first render say false. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);
}

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * True when the visitor is on a slow or metered connection (Data Saver on, or a 2G-class link).
 * Used to skip auto-playing video. Browsers without the Network Information API (Safari, Firefox)
 * report false, which means "go ahead", and the video still only loads when scrolled into view.
 */
export function useSlowConnection(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      const c = (navigator as Navigator & { connection?: NetworkInformation }).connection;
      return Boolean(c?.saveData) || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g";
    },
    () => false,
  );
}
