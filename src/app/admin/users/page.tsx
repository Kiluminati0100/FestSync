import { db } from "@/lib/db";
import { AdminUsersTable } from "@/components/festsync/admin/users-table";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await db.user.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { registrations: true } } } });
  return (
    <div>
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Admin</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">Search, filter and ban/unban any non-admin account.</p>
      </header>
      <AdminUsersTable users={users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, city: u.city, college: u.college, banned: u.banned, createdAt: u.createdAt.toISOString(), _count: { registrations: u._count.registrations } }))} />
    </div>
  );
}