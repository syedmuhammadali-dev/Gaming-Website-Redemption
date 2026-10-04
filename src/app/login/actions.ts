"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { hash } from "bcryptjs";
import { z } from "zod";
import { auth, signIn, signOut } from "@/auth";
import { db } from "@/server/db";
import { consumeRateLimit } from "@/server/rate-limit";
import { isStaff } from "@/lib/permissions";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(10).max(128),
});

async function clientKey() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

export async function authenticate(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  try {
    await signIn("credentials", { email, password: formData.get("password"), redirect: false });
  } catch (error) {
    if (error instanceof AuthError) redirect("/login?error=1");
    throw error;
  }
  const user = await db.user.findUnique({ where: { email }, select: { id: true, role: true, suspendedAt: true } });
  if (!user || user.suspendedAt) {
    await signOut({ redirect: false });
    redirect("/login?error=1");
  }
  if (isStaff(user.role)) {
    await db.auditLog.create({ data: { userId: user.id, action: "login", target: `user:${user.id}` } });
    redirect("/admin");
  }
  redirect("/dashboard");
}

export async function register(formData: FormData) {
  if (!(await consumeRateLimit(`register:${await clientKey()}`, 5, 3600))) redirect("/register?error=rate");
  // Honeypot: real users never fill this hidden field.
  if (formData.get("website")) redirect("/register?error=invalid");
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/register?error=invalid");
  const { name, email, password } = parsed.data;
  const passwordHash = await hash(password, 12);
  // Never reveal whether an email is registered: an existing account behaves like a new one.
  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (!existing) await db.user.create({ data: { name, email, passwordHash, role: "USER" } });
  redirect("/login?registered=1");
}

export async function logout() {
  const session = await auth();
  if (session?.user?.id && isStaff(session.user.role)) {
    await db.auditLog.create({ data: { userId: session.user.id, action: "logout", target: `user:${session.user.id}` } });
  }
  await signOut({ redirectTo: "/" });
}
