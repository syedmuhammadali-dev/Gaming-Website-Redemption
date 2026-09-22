import type { UserRole } from "@prisma/client";

const roleRank: Record<UserRole, number> = {
  MODERATOR: 1,
  EDITOR: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

export function hasMinimumRole(role: UserRole, minimumRole: UserRole) {
  return roleRank[role] >= roleRank[minimumRole];
}

export function canManageContent(role: UserRole) {
  return hasMinimumRole(role, "EDITOR");
}
