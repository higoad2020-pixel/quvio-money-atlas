import { z } from "zod";

export const adminRoles = [
  "super_admin",
  "admin",
  "finance_manager",
  "support_manager",
  "viewer",
] as const;
export type AdminRole = (typeof adminRoles)[number];
export const accessSchema = z.object({
  authorized: z.boolean(),
  roles: z.array(z.enum(adminRoles)),
});
export const directorySchema = z.object({
  total: z.number(),
  rows: z.array(
    z.object({
      id: z.string(),
      email: z.string().nullable(),
      username: z.string(),
      created_at: z.string(),
      last_sign_in_at: z.string().nullable(),
      roles: z.array(z.enum(adminRoles)),
    }),
  ),
});
export const dashboardSchema = z.object({
  registeredUsers: z.number(),
  activeUsers: z.number(),
  registrations: z.array(z.object({ day: z.string(), count: z.number() })),
  recentUsers: z.array(z.object({ id: z.string(), username: z.string(), created_at: z.string() })),
});
export function canReadDirectory(roles: readonly AdminRole[], staff = false) {
  return roles.some(
    (role) => role === "super_admin" || role === "admin" || (!staff && role === "support_manager"),
  );
}
export function canReadAudit(roles: readonly AdminRole[]) {
  return roles.some((role) => role === "super_admin" || role === "admin");
}
export const adminSearchSchema = z.object({
  q: z.string().optional(),
  page: z.number().optional(),
  sort: z.string().optional(),
});
export function directoryInput(search: {
  q?: string | undefined;
  page?: number | undefined;
  sort?: string | undefined;
}) {
  const sort: "newest" | "oldest" | "name" =
    search.sort === "oldest" || search.sort === "name" ? search.sort : "newest";
  return {
    q: (search.q ?? "").slice(0, 100),
    page: Math.max(1, Math.min(100000, Math.trunc(search.page ?? 1) || 1)),
    sort,
  };
}
export function adminHead(title: string) {
  const description = `${title} — Quvio's secure administration workspace.`;
  return {
    meta: [
      { title: `${title} | Quvio Admin` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Quvio Admin` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}
export const adminModules = [
  { key: "dashboard", path: "/admin", label: "Dashboard", group: "Overview" },
  { key: "users", path: "/admin/users", label: "All Users", group: "User management" },
  { key: "staff", path: "/admin/staff", label: "Admin Staff", group: "User management" },
  {
    key: "deposits",
    path: "/admin/deposits",
    label: "Deposits",
    group: "Financial management",
    source: "deposits",
  },
  {
    key: "withdrawals",
    path: "/admin/withdrawals",
    label: "Withdrawals",
    group: "Financial management",
    source: "withdrawals",
  },
  {
    key: "transactions",
    path: "/admin/transactions",
    label: "Transactions",
    group: "Financial management",
    source: "transactions",
  },
  {
    key: "investments",
    path: "/admin/investments",
    label: "Investments",
    group: "Investment management",
    source: "investments",
  },
  {
    key: "plans",
    path: "/admin/plans",
    label: "Investment Plans",
    group: "Investment management",
    source: "investment_plans",
  },
  {
    key: "referrals",
    path: "/admin/referrals",
    label: "Referrals",
    group: "Platform",
    source: "referrals",
  },
  {
    key: "support",
    path: "/admin/support",
    label: "Support Tickets",
    group: "Platform",
    source: "support_tickets",
  },
  {
    key: "notifications",
    path: "/admin/notifications",
    label: "Notifications",
    group: "Platform",
    source: "notifications",
  },
  {
    key: "settings",
    path: "/admin/settings",
    label: "Settings",
    group: "System",
    source: "platform_settings",
  },
  { key: "audit-logs", path: "/admin/audit-logs", label: "Audit Logs", group: "System" },
] as const;
export type AdminModuleKey = (typeof adminModules)[number]["key"];
