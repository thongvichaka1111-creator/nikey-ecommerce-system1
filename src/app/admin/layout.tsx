import { getSessionUser } from "@/lib/auth";
import { isStaff, navForRole } from "@/lib/rbac";
import { redirect } from "next/navigation";
import Link from "next/link";
export const dynamic = "force-dynamic";

// Every staff role sees only the sections its role may use (lib/rbac.ts).
// CUSTOMER must never reach /admin — they go back to the shop (/).
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");
  if (!isStaff(user.role)) redirect("/");
  const nav = navForRole(user.role);
  return (<div className="py-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="font-black text-lg">Admin · <span className="font-khmer">ផ្ទាំងគ្រប់គ្រង</span> <span className="ml-2 inline-block rounded-full bg-ink px-3 py-1 text-xs font-bold text-white align-middle">{user.role}</span></p>
      <p className="text-muted text-sm">{user.name} · <Link href="/" className="font-semibold text-accent">View shop · មើលហាង</Link></p>
    </div>
    <nav className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Admin sections">
      {nav.map((n) => <Link key={n.href} href={n.href} className="shrink-0 rounded-full bg-white border border-line px-4 h-11 inline-flex items-center font-medium hover:border-accent">{n.label} <span className="font-khmer text-muted ml-1 text-sm">{n.labelKm}</span></Link>)}
    </nav>
    <div className="mt-6">{children}</div>
  </div>);
}
