"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ImageUpload from "@/components/ImageUpload";
import AddressForm from "../../AddressForm";
import { toast } from "@/components/Toast";
const STATUS_LABEL: Record<string, string> = { PENDING_PAYMENT: "Pending", PAYMENT_REVIEW: "Payment review", PAID: "Confirmed", PROCESSING: "Processing", SHIPPED: "Shipped", OUT_FOR_DELIVERY: "Out for delivery", DELIVERED: "Delivered", CANCELLED: "Cancelled", RETURNED: "Returned" };
export default function ProfileForm({ user, addresses, orders }: { user: any; addresses: any[]; orders: any[] }) {
  const router = useRouter();
  // Seed state from the saved user once — untouched fields must never be sent as "".
  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [locale, setLocale] = useState(user.locale ?? "KM");
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl ?? "");
  const [addrList, setAddrList] = useState(addresses);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    if (name.trim().length < 2) { setMsg("Please enter your full name."); return; }
    setBusy(true);
    const res = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim(), phone: phone.trim(), locale }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    setMsg(res.ok ? "Profile saved." : data.error || "Could not save profile.");
    if (res.ok) { toast("Profile saved"); router.refresh(); }
  }
  async function removeAddress(id: string) {
    const res = await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    if (!res.ok) { toast("Could not delete that address"); return; }
    setAddrList(addrList.filter((a: any) => a.id !== id));
    toast("Address deleted");
  }
  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return (<div className="grid md:grid-cols-2 gap-6 mt-6 items-start">
    <section className="card p-6"><h2 className="text-xl font-bold">Profile</h2>
      <div className="flex items-center gap-4 mt-4">{photoUrl ? <img src={photoUrl} alt={user.name} onError={(e) => { const t = e.currentTarget; t.onerror = null; t.style.display = "none"; }} className="h-20 w-20 rounded-full object-cover" /> : <span className="h-20 w-20 rounded-full bg-ink text-white grid place-items-center text-2xl font-bold">{user.name.charAt(0)}</span>}
        <ImageUpload endpoint="/api/account/photo" label="Upload photo" onUploaded={(u) => { setPhotoUrl(u); toast("Photo updated"); }} /></div>
      {photoUrl && <button className="text-red-600 text-sm mt-2 h-11 px-2" onClick={async () => { await fetch("/api/account/photo", { method: "DELETE" }); setPhotoUrl(""); toast("Photo removed"); }}>Remove photo</button>}
      <label className="block mt-4 text-sm font-semibold" htmlFor="profile-name">Full name</label><input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} className="input mt-1" />
      <label className="block mt-4 text-sm font-semibold" htmlFor="profile-phone">Phone</label><input id="profile-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input mt-1" inputMode="tel" />
      {user.email && <p className="text-muted text-sm mt-4">Email: {user.email}</p>}
      <label className="block mt-4 text-sm font-semibold">Language / ភាសា</label><div className="flex gap-2 mt-1"><button type="button" onClick={() => setLocale("EN")} className={`h-11 px-4 rounded-full border ${locale === "EN" ? "bg-ink text-white" : "bg-white"}`}>English</button><button type="button" onClick={() => setLocale("KM")} className={`h-11 px-4 rounded-full border ${locale === "KM" ? "bg-ink text-white" : "bg-white"}`}>ខ្មែរ</button></div>
      <div className="flex flex-wrap gap-2 mt-6"><button onClick={save} disabled={busy} className="btn btn-accent">{busy ? "Saving…" : "Save"}</button><button onClick={signOut} className="btn btn-outline">Sign out</button></div>
      {msg && <p role="status" className="mt-2 text-accent font-semibold">{msg}</p>}
    </section>
    <div className="space-y-6">
      <section className="card p-6"><h2 className="text-xl font-bold">My addresses</h2>
        {addrList.length === 0 ? <p className="text-muted mt-2">No addresses yet — add one for faster checkout.</p> : addrList.map((a: any) => <div key={a.id} className="py-2 border-b border-line flex gap-2 items-start justify-between"><p><span className="font-semibold">{a.receiver}</span> · {a.phone}<br /><span className="text-muted text-sm">{a.detail}, {a.district ? `${a.district}, ` : ""}{a.province}</span></p><button onClick={() => removeAddress(a.id)} className="text-red-600 text-sm shrink-0 h-11 px-2">Delete</button></div>)}
        <AddressForm onAdded={(a) => setAddrList([...addrList, a])} />
      </section>
      <section className="card p-6"><h2 className="text-xl font-bold">Recent orders</h2>{orders.length === 0 ? <p className="text-muted mt-2">No orders yet.</p> : orders.map((o: any) => <p key={o.id} className="py-2 border-b border-line"><a href={`/track-order?code=${o.code}`} className="text-accent font-semibold">{o.code}</a> — {STATUS_LABEL[o.status] ?? o.status} — ${(o.totalCents / 100).toFixed(2)}</p>)}
        <Link href="/account/orders" className="btn btn-outline mt-4">View all orders</Link>
        <Link href="/account/wishlist" className="btn btn-outline mt-2 ml-2">My wishlist</Link>
      </section>
    </div>
  </div>);
}
