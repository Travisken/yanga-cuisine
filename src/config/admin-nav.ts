import type { Permission } from "@/lib/permissions";

export type NavIcon =
  | "overview" | "products" | "categories" | "media" | "homepage"
  | "gallery" | "testimonials" | "announcements" | "orders" | "settings" | "admins" | "audit";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: NavIcon;
  permission: Permission;
  /** Sections not built yet are shown as "Soon" and are not links. */
  built: boolean;
}

export const adminNav: AdminNavItem[] = [
  { label: "Overview", href: "/admin", icon: "overview", permission: "dashboard.view", built: true },
  { label: "Products", href: "/admin/products", icon: "products", permission: "content.manage", built: true },
  { label: "Categories", href: "/admin/categories", icon: "categories", permission: "content.manage", built: true },
  { label: "Homepage", href: "/admin/homepage", icon: "homepage", permission: "content.manage", built: true },
  { label: "Gallery", href: "/admin/gallery", icon: "gallery", permission: "content.manage", built: true },
  { label: "Testimonials", href: "/admin/testimonials", icon: "testimonials", permission: "content.manage", built: true },
  { label: "Banners & events", href: "/admin/announcements", icon: "announcements", permission: "content.manage", built: true },
  { label: "Orders & enquiries", href: "/admin/orders", icon: "orders", permission: "orders.manage", built: true },
  { label: "Business settings", href: "/admin/settings", icon: "settings", permission: "settings.manage", built: true },
  { label: "Administrators", href: "/admin/administrators", icon: "admins", permission: "admins.manage", built: true },
  { label: "Audit logs", href: "/admin/audit-logs", icon: "audit", permission: "audit.view", built: true },
];
