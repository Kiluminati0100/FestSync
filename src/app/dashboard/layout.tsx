import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) { redirect("/login?callbackUrl=/dashboard"); }
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) { redirect("/login?callbackUrl=/dashboard"); }
  if (user.banned) { redirect("/login?error=BannedAccount"); }
  if (user.role === "ADMIN") { redirect("/admin"); }
  return <>{children}</>;
}