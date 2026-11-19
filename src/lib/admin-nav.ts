import type { Permission } from "@/lib/permissions";

export type AdminNavItem = { href: string; label: string; permission: Permission };

export const adminNav: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard", permission: "dashboard:view" },
  { href: "/admin/articles", label: "Articles", permission: "content:write" },
  { href: "/admin/categories", label: "Categories", permission: "taxonomy:manage" },
  { href: "/admin/games", label: "Games", permission: "taxonomy:manage" },
  { href: "/admin/redeem-codes", label: "Redeem Codes", permission: "codes:write" },
  { href: "/admin/events", label: "Events", permission: "events:write" },
  { href: "/admin/media", label: "Media", permission: "media:manage" },
  { href: "/admin/spin-settings", label: "Spin Settings", permission: "spin:configure" },
  { href: "/admin/giveaways", label: "Giveaways", permission: "giveaways:manage" },
  { href: "/admin/comments", label: "Comments", permission: "reports:moderate" },
  { href: "/admin/reports", label: "Reports", permission: "reports:moderate" },
  { href: "/admin/users", label: "Users", permission: "users:view" },
  { href: "/admin/notifications", label: "Notifications", permission: "notifications:send" },
  { href: "/admin/admin-users", label: "Admin Users", permission: "admins:manage" },
  { href: "/admin/rewards", label: "Rewards", permission: "rewards:manage" },
  { href: "/admin/analytics", label: "Analytics", permission: "analytics:view" },
  { href: "/admin/newsletter", label: "Newsletter", permission: "newsletter:manage" },
  { href: "/admin/audit-logs", label: "Audit Logs", permission: "audit:view" },
  { href: "/admin/settings", label: "Settings", permission: "settings:manage" },
];
