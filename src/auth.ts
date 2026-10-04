import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { db } from "@/server/db";
import type { UserRole } from "@prisma/client";
import { consumeRateLimit } from "@/server/rate-limit";

const credentialsSchema = z.object({ email: z.string().email(), password: z.string().min(8).max(128) });

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/login" },
  providers: [Credentials({
    credentials: { email: {}, password: {} },
    async authorize(rawCredentials) {
      const parsed = credentialsSchema.safeParse(rawCredentials);
      if (!parsed.success) return null;
      if (process.env.DATABASE_URL && !(await consumeRateLimit(`login:${parsed.data.email.toLowerCase()}`, 5, 900))) return null;
      const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
      if (!user?.passwordHash || user.suspendedAt || !(await compare(parsed.data.password, user.passwordHash))) return null;
      return { id: user.id, email: user.email, name: user.name, role: user.role };
    },
  })],
  callbacks: {
    jwt({ token, user }) { if (user) { const identity = user as { id: string; role: UserRole }; token.userId = identity.id; token.role = identity.role; } return token; },
    session({ session, token }) { if (session.user && token.userId && token.role) { session.user.id = token.userId as string; session.user.role = token.role as UserRole; } return session; },
  },
});
