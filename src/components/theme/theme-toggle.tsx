"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./use-theme";
import { cn } from "@/lib/utils";

/**
 * Switches between dark and light mode. The icons are swapped by CSS (see globals.css),
 * so the button looks right before JavaScript has loaded.
 */
export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const { theme, toggle } = useTheme();
  const next = theme === "light" ? "dark" : "light";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-line text-ink transition-colors hover:bg-ink/10",
        withLabel ? "px-4 py-2 text-sm font-medium" : "size-10",
        className,
      )}
    >
      {/* Moon is shown in dark mode (click for light), sun in light mode (click for dark) */}
      <Moon className="theme-icon-dark size-[1.1rem]" aria-hidden />
      <Sun className="theme-icon-light size-[1.1rem]" aria-hidden />
      {withLabel && (
        <span>
          <span className="theme-icon-dark">Dark</span>
          <span className="theme-icon-light">Light</span>
        </span>
      )}
    </button>
  );
}
