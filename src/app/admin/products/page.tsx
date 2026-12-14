import { db } from "@/lib/db";
import { can, requireAdminPage } from "@/lib/rbac";
import { formatCents } from "@/components/AdminLabels";
import AdminProductActions from "@/components/AdminProductActions";
import Link from "next/link";
export const dynamic = "force-dynamic";

export default async function AdminProducts({ searchParams }: { searchParams: { q?: string; category?: string; stock?: string } }) {
  const user = await requireAdminPage("product:view");
  const q = (searchParams.q ?? "").trim();
  const categoryId = searchParams.category || "";
  const stockFilter = searchParams.stock || "";
  const categories = await db.category.findMany({ orderBy: { nameEn: "asc" } });
  const products = await db.product.findMany({
    where: {
      ...(q ? { OR: [{ nameEn: { contains: q, mode: "insensitive" } }, { nameKm: { contains: q } }, { variants: { some: { sku: { contains: q, mode: "insensitive" } } } }] } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(stockFilter === "low" ? { variants: { some: { stock: { lte: 5 } } } } : {}),
      ...(stockFilter === "out" ? { variants: { some: { stock: 0 } } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { category: true, variants: true },
  });
  const canEdit = can(user.role, "product:edit");
  return (<div>
    <div className="flex flex-wrap justify-between items-center gap-3"><h1 className="text-3xl font-black">Products <span className="font-khmer text-xl text-muted">ផលិតផល</span> ({products.length})</h1>
      {canEdit && <Link href="/admin/products/new" className="btn btn-accent">+ New product · បន្ថែម</Link>}</div>
    <form method="get" className="card p-4 mt-6 flex flex-wrap gap-3 items-end">
      <label className="text-sm font-semibold flex-1 min-w-52">Search<input name="q" defaultValue={q} placeholder="Name or SKU…" className="input mt-1" /></label>
      <label className="text-sm font-semibold">Category<select name="category" defaultValue={categoryId} className="input mt-1"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}</select></label>
      <label className="text-sm font-semibold">Stock<select name="stock" defaultValue={stockFilter} className="input mt-1"><option value="">All stock</option><option value="low">Low stock (≤ 5)</option><option value="out">Out of stock</option></select></label>
      <button className="btn">Search · ស្វែងរក</button>
      {(q || categoryId || stockFilter) && <Link href="/admin/products" className="font-semibold text-accent h-12 inline-flex items-center">Clear</Link>}
    </form>
    {products.length === 0 ? (
      <div className="card p-8 mt-6 text-center"><p className="font-bold text-lg">No products found</p><p className="text-muted mt-1">Try a different search, or add your first product.</p>{canEdit && <Link href="/admin/products/new" className="btn btn-accent mt-4">+ New product</Link>}</div>
    ) : (
      <div className="mt-6 space-y-2">{products.map((p) => {
        const stock = p.variants.reduce((a, v) => a + v.stock, 0);
        const low = p.variants.some((v) => v.stock <= 5);
        return (<div key={p.id} className="card p-4 flex flex-wrap items-center gap-4">
          {p.imageUrl ? <img src={p.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <span className="h-14 w-14 rounded-lg bg-line grid place-items-center text-muted">—</span>}
          <div className="flex-1 min-w-52">
            <p className="font-semibold">{p.nameEn} <span className="font-khmer text-muted font-normal">{p.nameKm}</span> {!p.isActive && <span className="ml-1 rounded-full bg-line px-2 py-0.5 text-xs font-bold">INACTIVE</span>} {p.isFeatured && <span className="ml-1 rounded-full bg-accent text-white px-2 py-0.5 text-xs font-bold">FEATURED</span>}</p>
            <p className="text-muted text-sm">{p.category.nameEn} · {p.variants.length} variants · <span className={low ? "text-amber-600 font-semibold" : ""}>{stock} in stock</span>{p.variants.length > 0 && <> · from {formatCents(Math.min(...p.variants.map((v) => v.priceCents)))}</>}</p>
          </div>
          {canEdit && <AdminProductActions productId={p.id} isActive={p.isActive} />}
          {canEdit && <Link href={`/admin/products/${p.id}`} className="font-semibold text-accent">Edit · កែប្រែ</Link>}
        </div>);
      })}</div>)}
  </div>);
}
