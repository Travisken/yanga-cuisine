"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Server snapshot is empty so the footer can prerender; the client fills in the year. */
export function CopyrightYear() {
  const year = useSyncExternalStore(
    subscribe,
    () => String(new Date().getFullYear()),
    () => "",
  );
  return <span suppressHydrationWarning>{year}</span>;
}
