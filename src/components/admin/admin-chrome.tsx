"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Boxes, ClipboardList, ExternalLink, Image as ImageIcon, LayoutDashboard, LayoutTemplate, Megaphone, Menu, MessageSquareQuote,
  ScrollText, Settings, Shapes, Users, X, type LucideIcon,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Logo } from "@/components/layout/logo";
import { signOut } from "@/actions/auth";
import type { AdminNavItem, NavIcon } from "@/config/admin-nav";
import { cn } from "@/lib/utils";

const icons: Record<NavIcon, LucideIcon> = {
  overview: LayoutDashboard, products: Boxes, categories: Shapes, media: ImageIcon, homepage: LayoutTemplate,
  gallery: ImageIcon, testimonials: MessageSquareQuote, announcements: Megaphone, orders: ClipboardList, settings: Settings,
  admins: Users, audit: ScrollText,
};

interface ChromeProps {
  items: AdminNavItem[];
  user: { name: string; email: string; roleLabel: string };
  children: React.ReactNode;
}

function NavList({ items, onNavigate }: { items: AdminNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = icons[item.icon];
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const base = "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors";
        if (!item.built) {
          return (
            <span key={item.href} aria-disabled="true" className={cn(base, "cursor-not-allowed text-muted")}>
              <Icon className="size-4" aria-hidden />
              {item.label}
              <span className="ml-auto rounded-sm bg-ink/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">Soon</span>
            </span>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(base, active ? "bg-pill text-on-pill" : "text-ink/80 hover:bg-ink/10 hover:text-ink")}
          >
            <Icon className="size-4" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ items, onNavigate }: { items: AdminNavItem[]; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-8 p-4">
      <Link href="/admin" onClick={onNavigate} aria-label="Admin home" className="px-2 pt-2">
        <Logo className="h-10" />
      </Link>
      <NavList items={items} onNavigate={onNavigate} />
      <Link href="/" target="_blank" className="mt-auto flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-muted transition-colors hover:text-ink">
        <ExternalLink className="size-4" aria-hidden /> View website
      </Link>
    </div>
  );
}

function Breadcrumbs({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname();
  const current = items.find((i) => (i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href)));
  return (
    <p className="text-sm text-muted">
      <span>Admin</span>
      {current && current.href !== "/admin" && (
        <>
          <span aria-hidden className="mx-2">/</span>
          <span className="font-medium text-ink">{current.label}</span>
        </>
      )}
    </p>
  );
}

export function AdminChrome({ items, user, children }: ChromeProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-root">
      <aside className="contour-bg fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-alt/90 lg:block">
        <SidebarBody items={items} />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-main/80 px-4 py-3 backdrop-blur-xl md:px-8">
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger aria-label="Open navigation" className="rounded-sm p-2 lg:hidden">
              <Menu className="size-5" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="dialog-overlay fixed inset-0 z-40 bg-black/60 lg:hidden" />
              <Dialog.Content className="drawer-content fixed inset-y-0 left-0 z-50 w-72 border-r border-line bg-main lg:hidden">
                <Dialog.Title className="sr-only">Admin navigation</Dialog.Title>
                <Dialog.Description className="sr-only">Choose an admin section</Dialog.Description>
                <Dialog.Close aria-label="Close navigation" className="absolute right-3 top-4 rounded-sm p-2 text-ink">
                  <X className="size-5" />
                </Dialog.Close>
                <SidebarBody items={items} onNavigate={() => setOpen(false)} />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <Breadcrumbs items={items} />

          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-muted">{user.roleLabel}</p>
            </div>
            <span
              aria-hidden
              className="flex size-9 items-center justify-center rounded-full bg-accent text-sm font-bold text-white"
            >
              {user.name.charAt(0).toUpperCase()}
            </span>
            <form action={signOut}>
              <button type="submit" className="rounded-sm border border-line px-3 py-2 text-sm font-medium hover:bg-alt">
                Sign out
              </button>
            </form>
          </div>
        </header>

        <div className="px-4 py-8 md:px-8">{children}</div>
      </div>
    </div>
  );
}
