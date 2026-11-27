"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const pathname = usePathname();
  const isMenuPage = pathname === "/menu";

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      data-site-header
      data-scrolled={scrolled ? "true" : "false"}
      className="fixed inset-x-0 top-0 z-40 md:px-(--page-pad) md:pt-4"
    >
      <div
        className={cn(
          "mx-auto flex items-center justify-between max-sm:pl-5 max-sm:pr-2 max-sm:py-2  transition-all duration-300",
          scrolled
            ? cn(
                "md:max-w-5xl border border-line bg-main/95 pl-5 pr-2 py-2 shadow-xl shadow-black/15 backdrop-blur-xl",
                isMenuPage
                  ? "md:rounded-t-2xl md:rounded-b-none border-b-0 shadow-none"
                  : "md:rounded-full",
              )
            : "max-w-[var(--container)] px-0 py-3",
        )}
      >
        {/* Logo */}
        <Link
          href="/"
          aria-label="Yanga Cuisine home"
          className="shrink-0"
        >
          <Logo
            className={cn(
              "w-auto transition-all duration-300",
              scrolled ? "h-9" : "h-12",
            )}
          />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main"
          className="hidden items-center gap-1 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                isCurrent(link.href) ? "page" : undefined
              }
              className={cn(
                "rounded-sm px-4 py-2 text-sm font-medium transition-all duration-200",
                isCurrent(link.href)
                  ? "text-accent bg-white"
                  : "text-ink/85 hover:bg-ink/5 hover:text-accent-text",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <Link
          href="/menu"
          className="hidden rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink md:inline-block"
        >
          Order now
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="rounded-full p-2 text-ink hover:bg-ink/5 md:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile navigation */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-5xl overflow-hidden rounded-2xl border border-line bg-main/95 shadow-xl backdrop-blur-xl md:hidden"
          >
            <nav
              aria-label="Mobile"
              className="flex flex-col gap-1 px-4 py-4"
            >
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={
                    isCurrent(link.href) ? "page" : undefined
                  }
                  className={cn(
                    "rounded-xl px-4 py-2 text-md font-medium transition-colors",
                    isCurrent(link.href)
                      ? "bg-white text-accent"
                      : "text-ink hover:bg-ink/5",
                  )}
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/menu"
                onClick={() => setOpen(false)}
                className="mt-3 rounded-xl bg-accent py-2 text-center font-semibold text-white"
              >
                Order now
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}