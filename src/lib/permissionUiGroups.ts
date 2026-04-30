import type { AppPermission } from "@/lib/permissions";

export type PermissionGroupDef = {
  id: string;
  title: string;
  permissions: readonly AppPermission[];
};

export const PERMISSION_UI_GROUPS: readonly PermissionGroupDef[] = [
  {
    id: "users",
    title: "Users",
    permissions: ["users.view", "users.create", "users.update", "users.delete"],
  },
  {
    id: "products",
    title: "Products",
    permissions: ["products.view", "products.create", "products.update", "products.delete"],
  },
  {
    id: "tickets",
    title: "Tickets",
    permissions: ["tickets.view", "tickets.reply", "tickets.close", "tickets.delete"],
  },
  {
    id: "settings",
    title: "Settings",
    permissions: ["settings.view"],
  },
  {
    id: "analytics",
    title: "Analytics",
    permissions: ["analytics.view"],
  },
] as const;
