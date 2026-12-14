import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import ProfileForm from "./ProfileForm";
export const dynamic = "force-dynamic";
export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login?next=/account/profile");
  const [addresses, orders] = await Promise.all([db.address.findMany({ where: { userId: user.id } }), db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 })]);
  // Only safe fields go to the client component — never passwordHash.
  const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone, locale: user.locale, photoUrl: user.photoUrl, role: user.role };
  return (<div className="py-10"><h1 className="text-3xl font-black">My account</h1>
    {user.role && user.role !== "CUSTOMER" && <div className="card p-6 mt-6 flex flex-wrap items-center gap-4 justify-between"><div><h2 className="text-xl font-bold">Staff dashboard — {user.role.replace(/_/g, " ")}</h2><p className="text-muted mt-1">You are signed in as staff. Open your dashboard to manage orders, products, delivery, finance and more.</p></div><Link href="/admin" className="btn btn-accent">Open dashboard</Link></div>}
    <ProfileForm user={safeUser} addresses={addresses} orders={orders} /></div>);
}
