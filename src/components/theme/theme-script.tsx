import { DEFAULT_THEME, THEME_COLORS, THEME_KEY } from "@/lib/theme";

/**
 * Runs in <head> before the first paint, so the page never flashes the wrong theme.
 * It only reads one localStorage key and sets one attribute on <html>.
 */
const source = `(function(){var d=document.documentElement,t="${DEFAULT_THEME}";try{var s=localStorage.getItem("${THEME_KEY}");if(s==="light"||s==="dark")t=s}catch(e){}if(t==="system"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}d.setAttribute("data-theme",t);var c=${JSON.stringify(THEME_COLORS)};function m(){var e=document.querySelector('meta[name="theme-color"]');if(e)e.setAttribute("content",c[t])}m();document.addEventListener("DOMContentLoaded",m)})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: source }} />;
}
