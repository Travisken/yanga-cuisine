/**
 * Theme settings shared by the inline boot script (app/layout.tsx) and the toggle.
 *
 * DEFAULT_THEME is what a first-time visitor sees. "dark" is the original Yanga Cuisine look.
 * Use "system" to follow the visitor's device setting instead. A visitor's own choice (saved in
 * this browser) always wins, on both the website and the admin.
 */
export type Theme = "dark" | "light";
export const THEME_KEY = "yanga-theme";
export const DEFAULT_THEME: Theme | "system" = "dark";
/** Colours of the browser address bar on phones, per theme. */
export const THEME_COLORS: Record<Theme, string> = { dark: "#1e0404", light: "#fbf6f1" };
