import "server-only";
import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { can, isStaff, type Permission } from "@/lib/permissions";

export type Actor = { id: string; email: string; role: UserRole };

/**
 * Resolves the signed-in user from the database rather than trusting the JWT,
 * so demotions and suspensions take effect immediately.
 */
export async function getActor(): Promise<Actor | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { id: true, email: true, role: true, suspendedAt: true } });
  if (!user || user.suspendedAt) return null;
  return { id: user.id, email: user.email, role: user.role };
}

/** For server actions: throws instead of redirecting so the failure is explicit. */
export async function requirePermission(permission: Permission): Promise<Actor> {
  const actor = await getActor();
  if (!actor || !can(actor.role, permission)) throw new Error("You are not authorized to perform this action.");
  return actor;
}

/** For admin pages: redirects unauthenticated users to login and non-permitted users to their dashboard. */
export async function requirePagePermission(permission: Permission): Promise<Actor> {
  const actor = await getActor();
  if (!actor) redirect("/login");
  if (!can(actor.role, permission)) redirect(isStaff(actor.role) ? "/admin" : "/dashboard");
  return actor;
}

export async function requireStaff(): Promise<Actor> {
  const actor = await getActor();
  if (!actor) redirect("/login");
  if (!isStaff(actor.role)) redirect("/dashboard");
  return actor;
}
