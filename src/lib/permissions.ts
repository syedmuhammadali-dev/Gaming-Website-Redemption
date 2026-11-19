import type { UserRole } from "@prisma/client";

export const permissions = [
  "dashboard:view",
  "content:write",
  "content:delete",
  "codes:write",
  "codes:delete",
  "events:write",
  "events:delete",
  "taxonomy:manage",
  "media:manage",
  "spin:configure",
  "giveaways:manage",
  "rewards:manage",
  "users:view",
  "users:moderate",
  "reports:moderate",
  "notifications:send",
  "analytics:view",
  "settings:manage",
  "audit:view",
  "admins:manage",
  "newsletter:manage",
] as const;

export type Permission = (typeof permissions)[number];

const editorPermissions: Permission[] = ["dashboard:view", "content:write", "codes:write", "events:write", "taxonomy:manage", "media:manage"];
const moderatorPermissions: Permission[] = ["dashboard:view", "users:view", "users:moderate", "reports:moderate"];
const adminPermissions: Permission[] = [
  ...editorPermissions,
  ...moderatorPermissions,
  "content:delete",
  "events:delete",
  "spin:configure",
  "giveaways:manage",
  "rewards:manage",
  "notifications:send",
  "analytics:view",
  "settings:manage",
  "audit:view",
  "newsletter:manage",
];

const rolePermissions: Record<UserRole, ReadonlySet<Permission>> = {
  USER: new Set(),
  MODERATOR: new Set(moderatorPermissions),
  EDITOR: new Set(editorPermissions),
  ADMIN: new Set(adminPermissions),
  SUPER_ADMIN: new Set(permissions),
};

export function can(role: UserRole | undefined | null, permission: Permission) {
  return role ? rolePermissions[role].has(permission) : false;
}

export function isStaff(role: UserRole | undefined | null) {
  return !!role && role !== "USER";
}

export function canManageContent(role: UserRole) {
  return can(role, "content:write");
}
