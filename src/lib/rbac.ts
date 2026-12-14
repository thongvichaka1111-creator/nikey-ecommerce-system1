import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { getSessionUser } from "./auth";
// Permission -> roles allowed. Role changes are SUPER_ADMIN only.
export const PERMISSIONS: Record<string, Role[]> = {
  "product:edit": ["SUPER_ADMIN", "ADMIN", "MANAGER", "CONTENT", "INVENTORY"],
  "product:view": ["SUPER_ADMIN", "ADMIN", "MANAGER", "CONTENT", "INVENTORY", "SALES", "WAREHOUSE"],
  "stock:adjust": ["SUPER_ADMIN", "ADMIN", "INVENTORY"],
  "stock:view": ["SUPER_ADMIN", "ADMIN", "MANAGER", "INVENTORY", "WAREHOUSE"],
  "order:manage": ["SUPER_ADMIN", "ADMIN", "MANAGER", "SALES", "CASHIER"],
  "payment:verify": ["SUPER_ADMIN", "ADMIN", "CASHIER", "FINANCE"],
  "delivery:manage": ["SUPER_ADMIN", "ADMIN", "DELIVERY", "WAREHOUSE"],
  "return:manage": ["SUPER_ADMIN", "ADMIN", "SUPPORT", "FINANCE"],
  "finance:view": ["SUPER_ADMIN", "ADMIN", "FINANCE"],
  "finance:manage": ["SUPER_ADMIN", "ADMIN", "FINANCE"],
  "user:manage": ["SUPER_ADMIN", "ADMIN"],
  "role:change": ["SUPER_ADMIN"],
  "report:view": ["SUPER_ADMIN", "ADMIN", "MANAGER", "FINANCE"],
};
export const can = (role: Role, action: string) => PERMISSIONS[action]?.includes(role) ?? false;
export const isStaff = (role: Role) => role !== "CUSTOMER";

// Admin sidebar sections. `permission: null` = every staff role (dashboard).
export const ADMIN_NAV: { label: string; labelKm: string; href: string; permission: string | null }[] = [
  { label: "Dashboard", labelKm: "ផ្ទាំងគ្រប់គ្រង", href: "/admin", permission: null },
  { label: "Products", labelKm: "ផលិតផល", href: "/admin/products", permission: "product:view" },
  { label: "Orders", labelKm: "ការបញ្ជាទិញ", href: "/admin/orders", permission: "order:manage" },
  { label: "Delivery", labelKm: "ការដឹកជញ្ជូន", href: "/admin/delivery", permission: "delivery:manage" },
  { label: "Returns", labelKm: "ត្រឡប់ទំនិញ", href: "/admin/returns", permission: "return:manage" },
  { label: "Inventory", labelKm: "ស្តុក", href: "/admin/inventory", permission: "stock:view" },
  { label: "Finance", labelKm: "ហិរញ្ញវត្ថុ", href: "/admin/finance", permission: "finance:view" },
  { label: "Users", labelKm: "អ្នកប្រើប្រាស់", href: "/admin/users", permission: "user:manage" },
  { label: "Reports", labelKm: "របាយការណ៍", href: "/admin/reports", permission: "report:view" },
];
export const navForRole = (role: Role) => ADMIN_NAV.filter((n) => n.permission === null || can(role, n.permission));

/**
 * Server-side page guard for /admin pages. Call at the top of a server
 * component before any data is fetched or rendered.
 * - Not signed in -> /auth/login
 * - CUSTOMER (never allowed in /admin) -> / (the shop)
 * - Staff without the required permission -> /admin (dashboard)
 * Returns the signed-in user.
 */
export async function requireAdminPage(action: string | null) {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");
  if (user.role === "CUSTOMER") redirect("/");
  if (action && !can(user.role, action)) redirect("/admin");
  return user;
}
