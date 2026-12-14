import { db } from "@/lib/db";
import { can, requireAdminPage } from "@/lib/rbac";
import { formatCents, formatDateTime } from "@/components/AdminLabels";
import AdminStockAdjust from "@/components/AdminStockAdjust";
import Link from "next/link";
export const dynamic = "force-dynamic";

export default async function AdminInventory() {
  const user = await requireAdminPage("stock:view");
  const canAdjust = can(user.role, "stock:adjust");
  const [lowStock, outOfStock, movements, totalValue] = await Promise.all([
    db.productVariant.findMany({ where: { stock: { lte: 5, gt: 0 }, isActive: true }, include: { product: true }, orderBy: { stock: "asc" }, take: 50 }),
    db.productVariant.findMany({ where: { stock: 0, isActive: true }, include: { product: true }, orderBy: { product: { nameEn: "asc" } }, take: 50 }),
    db.stockMovement.findMany({ orderBy: { createdAt: "desc" }, include: { variant: { include: { product: true } } }, take: 50 }),
    db.productVariant.aggregate({ _sum: { stock: true } }),
  ]);
  return (<div>
    <h1 className="text-3xl font-black">Inventory <span className="font-khmer text-xl text-muted">ស្តុក</span></h1>
    <p className="text-muted mt-1">{totalValue._sum.stock ?? 0} units in stock across all active variants. Stock is never oversold — checkout refuses orders when stock is insufficient.</p>

    <h2 className="text-xl font-bold mt-8">Out of stock <span className="font-khmer text-muted text-base">អស់ស្តុក</span> ({outOfStock.length})</h2>
    {outOfStock.length === 0 ? <p className="card p-5 mt-3 text-muted">Nothing is out of stock.</p> : outOfStock.map((v) => (
      <div key={v.id} className="card p-4 mt-3">
        <div className="flex flex-wrap justify-between gap-3">
          <div><p className="font-bold">{v.product.nameEn} <span className="text-muted font-normal text-sm">{v.sku}{v.size ? ` · ${v.size}` : ""}{v.color ? ` · ${v.color}` : ""}</span></p>
          <p className="text-muted text-sm">Price {formatCents(v.priceCents)} · Cost {formatCents(v.costCents)}</p></div>
          <span className="font-bold text-red-600">0 in stock</span>
        </div>
        {canAdjust && <div className="mt-3"><AdminStockAdjust variantId={v.id} stock={v.stock} /></div>}
        <p className="text-sm mt-2"><Link href={`/admin/products/${v.productId}`} className="text-accent font-semibold">Edit product →</Link></p>
      </div>))}

    <h2 className="text-xl font-bold mt-10">Low stock (1–5 left) <span className="font-khmer text-muted text-base">ស្តុកទាប</span> ({lowStock.length})</h2>
    {lowStock.length === 0 ? <p className="card p-5 mt-3 text-muted">No low-stock variants.</p> : lowStock.map((v) => (
      <div key={v.id} className="card p-4 mt-3">
        <div className="flex flex-wrap justify-between gap-3">
          <div><p className="font-bold">{v.product.nameEn} <span className="text-muted font-normal text-sm">{v.sku}{v.size ? ` · ${v.size}` : ""}{v.color ? ` · ${v.color}` : ""}</span></p>
          <p className="text-muted text-sm">Price {formatCents(v.priceCents)} · Cost {formatCents(v.costCents)}</p></div>
          <span className="font-bold text-amber-600">{v.stock} left</span>
        </div>
        {canAdjust && <div className="mt-3"><AdminStockAdjust variantId={v.id} stock={v.stock} /></div>}
      </div>))}
    {!canAdjust && <p className="text-muted text-sm mt-3">Your role ({user.role}) can view inventory but not adjust stock. Stock adjustment is SUPER_ADMIN / ADMIN / INVENTORY only.</p>}

    <h2 className="text-xl font-bold mt-10">Recent stock movements <span className="font-khmer text-muted text-base">ចលនាស្តុក</span></h2>
    {movements.length === 0 ? <p className="card p-5 mt-3 text-muted">No stock movements yet. Sales, returns and adjustments are recorded here.</p> : (
      <div className="card mt-3 divide-y divide-line">{movements.map((m) => (
        <div key={m.id} className="p-4 flex flex-wrap justify-between gap-3 text-sm">
          <span><strong>{m.variant.product.nameEn}</strong> <span className="text-muted">{m.variant.sku}</span><br /><span className="text-muted">{m.reason}{m.note ? ` · ${m.note}` : ""}{m.refId ? ` · Ref ${m.refId}` : ""}</span></span>
          <span className="text-right"><span className={`font-bold ${m.change >= 0 ? "text-accent" : "text-red-600"}`}>{m.change >= 0 ? `+${m.change}` : m.change}</span><br /><span className="text-muted">{formatDateTime(m.createdAt)}</span></span>
        </div>))}</div>)}
  </div>);
}
