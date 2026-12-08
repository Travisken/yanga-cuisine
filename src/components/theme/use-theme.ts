"use client";

import { useCallback, useSyncExternalStore } from "react";
import { THEME_COLORS, THEME_KEY, type Theme } from "@/lib/theme";

function read(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function apply(theme: Theme, animate: boolean) {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-switching");
    window.setTimeout(() => root.classList.remove("theme-switching"), 300);
  }
  root.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // Another tab changed the theme: follow it.
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY && (e.newValue === "light" || e.newValue === "dark")) apply(e.newValue, false);
  };
  window.addEventListener("storage", onStorage);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}

/** The current theme, and a setter that also remembers the choice in this browser. */
export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void; toggle: () => void } {
  // The server cannot know the visitor's theme, so it renders "dark". The real value is read after hydration.
  const theme = useSyncExternalStore(subscribe, read, (): Theme => "dark");

  const setTheme = useCallback((next: Theme) => {
    apply(next, true);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage blocked (private mode): the choice still applies for this visit */
    }
  }, []);

  const toggle = useCallback(() => setTheme(read() === "light" ? "dark" : "light"), [setTheme]);
  return { theme, setTheme, toggle };
}
