"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

/**
 * @param barOffset CSS length of the announcement bar above the header (for the first paint). The header
 *   sits just under the bar and slides to the top of the screen as the bar scrolls away.
 */
export function Header({ barOffset = "0px" }: { barOffset?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const pathname = usePathname();
  const isMenuPage = pathname === "/menu";

  // The menu is open only on the pathname where it was opened.
  const open = openPath === pathname;

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // Track scroll position, and keep the header just below the announcement bar while it is on screen.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      const bar = document.querySelector<HTMLElement>("[data-announce-bar]");
      const offset = bar && bar.offsetParent !== null ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
      headerRef.current?.style.setProperty("top", `${offset}px`);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const bar = document.querySelector<HTMLElement>("[data-announce-bar]");
    const observer = bar ? new ResizeObserver(onScroll) : null;
    if (bar) observer?.observe(bar);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // Handle Escape key and prevent background scrolling while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      data-site-header
      data-scrolled={scrolled ? "true" : "false"}
      style={{ top: barOffset }}
      className="fixed inset-x-0 z-40 md:px-(--page-pad) md:pt-4"
    >
      <div
        className={cn(
          "mx-auto flex items-center justify-between gap-2 max-sm:py-2 max-sm:pl-5 max-sm:pr-2 transition-all duration-300",
          scrolled
            ? cn(
                "md:border md:border-line bg-main/70 py-2 pl-5 pr-2 shadow-xl shadow-black/15 backdrop-blur-xl md:max-w-5xl",
                isMenuPage ? "border-b-0 shadow-none md:rounded-t-2xl md:rounded-b-none" : "md:rounded-sm",
              )
            : "max-w-[var(--container)] py-3",
        )}
      >
        <Link href="/" aria-label="Yanga Cuisine home" className="shrink-0">
          <Logo className={cn("w-auto transition-all duration-300", scrolled ? "h-9" : "h-12")} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              className={cn(
                "rounded-sm px-4 py-2 text-sm font-medium transition-all duration-200",
                isCurrent(link.href) ? "bg-pill text-on-pill" : "text-ink/85 hover:bg-ink/5 hover:text-accent-text",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/menu"
            className="hidden rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-inverse hover:text-on-inverse md:inline-block"
          >
            Order now
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpenPath(open ? null : pathname)}
            className="rounded-full p-2 text-ink hover:bg-ink/5 md:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div
          style={{ animation: "rise 200ms ease-out both" }}
          className="mx-auto mt-2 max-w-5xl overflow-hidden rounded-2xl border border-line bg-main/95 shadow-xl backdrop-blur-xl md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1 px-4 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpenPath(null)}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-sm px-4 py-2.5 text-base font-medium transition-colors",
                  isCurrent(link.href) ? "bg-pill text-on-pill" : "text-ink hover:bg-ink/5",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/menu"
              onClick={() => setOpenPath(null)}
              className="mt-3 rounded-sm bg-accent py-2.5 text-center font-semibold text-white"
            >
              Order now
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
