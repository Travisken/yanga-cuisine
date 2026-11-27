export const ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR", "ORDER_MANAGER"] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | "dashboard.view"
  | "content.manage" // products, categories, media, homepage, gallery, testimonials
  | "orders.manage"
  | "settings.manage"
  | "admins.manage"
  | "audit.view";

const matrix: Record<Role, readonly Permission[]> = {
  SUPER_ADMIN: ["dashboard.view", "content.manage", "orders.manage", "settings.manage", "admins.manage", "audit.view"],
  ADMIN: ["dashboard.view", "content.manage", "orders.manage", "settings.manage"],
  EDITOR: ["dashboard.view", "content.manage"],
  ORDER_MANAGER: ["dashboard.view", "orders.manage"],
};

export function can(role: Role, permission: Permission): boolean {
  return matrix[role].includes(permission);
}

export const roleLabel: Record<Role, string> = {
  SUPER_ADMIN: "Super admin",
  ADMIN: "Admin",
  EDITOR: "Editor",
  ORDER_MANAGER: "Order manager",
};
