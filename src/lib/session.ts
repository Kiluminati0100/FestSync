import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Role } from "@/lib/format";

export async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return null;
  if (user.banned) return null;
  return user;
}

export function requireRole(user: { role: string } | null, ...roles: Role[]) {
  if (!user) return false;
  return roles.includes(user.role as Role);
}