"use client";

import { useCallback, useSyncExternalStore } from "react";

export type MenuLayout = "cards" | "list";

const KEY = "yanga-menu-layout";
const EVENT = "yanga-menu-layout-change";

// Used when the browser blocks localStorage (private mode, strict settings), so the toggle still works.
let memory: MenuLayout = "cards";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

function read(): MenuLayout {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "list" || saved === "cards") return saved;
  } catch {
    /* storage unavailable: fall through to memory */
  }
  return memory;
}

/**
 * The visitor's preferred menu layout, remembered between visits.
 * The server and first paint use "cards", then the saved choice applies without a hydration mismatch.
 */
export function useMenuLayout(): [MenuLayout, (layout: MenuLayout) => void] {
  const layout = useSyncExternalStore(subscribe, read, (): MenuLayout => "cards");
  const setLayout = useCallback((next: MenuLayout) => {
    memory = next;
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      /* ignore: memory keeps it for this visit */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [layout, setLayout];
}