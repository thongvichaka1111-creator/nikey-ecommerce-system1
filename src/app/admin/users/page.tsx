import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/rbac";
import { formatDate } from "@/components/AdminLabels";
import AdminRoleSelect from "@/components/AdminRoleSelect";
import AdminUserActions from "@/components/AdminUserActions";
import Link from "next/link";
export const dynamic = "force-dynamic";

const ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "SALES", "CASHIER", "INVENTORY", "WAREHOUSE", "DELIVERY", "SUPPORT", "FINANCE", "CONTENT", "CUSTOMER"];

export default async function AdminUsers({ searchParams }: { searchParams: { q?: string; role?: string } }) {
  const user = await requireAdminPage("user:manage");
  const q = (searchParams.q ?? "").trim();
  const roleFilter = ROLES.includes(searchParams.role ?? "") ? searchParams.role! : "";
  const users = await db.user.findMany({
    where: {
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {}),
      ...(roleFilter ? { role: roleFilter as any } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true, _count: { select: { orders: true } } },
  });
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const counts = await db.user.groupBy({ by: ["role"], _count: { _all: true } });
  return (<div>
    <h1 className="text-3xl font-black">Users <span className="font-khmer text-xl text-muted">អ្នកប្រើប្រាស់</span> ({users.length})</h1>
    <p className="text-muted mt-1">Staff roles: {counts.filter((c) => c.role !== "CUSTOMER").map((c) => `${c.role} (${c._count._all})`).join(" · ") || "none yet"} · Customers: {counts.find((c) => c.role === "CUSTOMER")?._count._all ?? 0}</p>
    <p className="text-muted mt-1">Role changes are <strong>Super Admin only</strong> and are written to the audit log. You cannot change your own role.</p>
    <form method="get" className="card p-4 mt-6 flex flex-wrap gap-3 items-end">
      <label className="text-sm font-semibold flex-1 min-w-52">Search<input name="q" defaultValue={q} placeholder="Name, email or phone…" className="input mt-1" /></label>
      <label className="text-sm font-semibold">Role<select name="role" defaultValue={roleFilter} className="input mt-1"><option value="">All roles</option>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
      <button className="btn">Search · ស្វែងរក</button>
      {(q || roleFilter) && <Link href="/admin/users" className="font-semibold text-accent h-12 inline-flex items-center">Clear</Link>}
    </form>
    {users.length === 0 ? (
      <div className="card p-8 mt-6 text-center"><p className="font-bold text-lg">No users found</p><p className="text-muted mt-1">Try a different search or role filter.</p></div>
    ) : users.map((u) => (
      <div key={u.id} className="card p-4 mt-3 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-52">
          <p className="font-semibold">{u.name} {!u.isActive && <span className="ml-1 rounded-full bg-line px-2 py-0.5 text-xs font-bold">DEACTIVATED</span>}</p>
          <p className="text-muted text-sm">{u.email ?? u.phone ?? "—"} · Joined {formatDate(u.createdAt)} · {u._count.orders} order{u._count.orders === 1 ? "" : "s"}</p>
        </div>
        <AdminRoleSelect userId={u.id} role={u.role} disabled={!isSuperAdmin || u.id === user.id} disabledReason={u.id === user.id ? "This is you — your own role cannot be changed here." : !isSuperAdmin ? "Super Admin only" : undefined} />
        {u.id !== user.id && <AdminUserActions userId={u.id} isActive={u.isActive} userName={u.name} />}
      </div>))}
  </div>);
}
