import { db } from "@/lib/db";
import { can, requireAdminPage } from "@/lib/rbac";
import { formatCents } from "@/components/AdminLabels";
import { notFound } from "next/navigation";
import ProductForm from "../ProductForm";
import AdminVariantForm from "@/components/AdminVariantForm";
import AdminStockAdjust from "@/components/AdminStockAdjust";
export const dynamic = "force-dynamic";
export default async function EditProduct({ params }: { params: { id: string } }) {
  const user = await requireAdminPage("product:view");
  const product = await db.product.findUnique({ where: { id: params.id }, include: { variants: { orderBy: { sku: "asc" } }, images: true } });
  if (!product) notFound();
  const [categories, brands] = await Promise.all([db.category.findMany({ orderBy: { nameEn: "asc" } }), db.brand.findMany({ orderBy: { name: "asc" } })]);
  const canEdit = can(user.role, "product:edit");
  const canAdjustStock = can(user.role, "stock:adjust");
  return (<div>
    <h1 className="text-3xl font-black">Edit — {product.nameEn}</h1>
    <p className="text-muted mt-1">Slug: {product.slug} · {product.variants.reduce((a, v) => a + v.stock, 0)} units in stock across {product.variants.length} variants</p>
    {canEdit ? <ProductForm categories={categories} brands={brands} product={product} /> : <p className="card p-5 mt-6 text-muted">Your role ({user.role}) can view products but not edit them.</p>}

    <h2 className="text-xl font-bold mt-10">Variants <span className="font-khmer text-muted text-base">ប្រភេទ</span> ({product.variants.length})</h2>
    {product.variants.length === 0 ? <p className="card p-5 mt-3 text-muted">No variants yet — add one below. A product needs at least one variant with stock before customers can buy it.</p> : product.variants.map((v) => (
      <div key={v.id} className="card p-4 mt-3">
        <div className="flex flex-wrap justify-between gap-3">
          <div><p className="font-bold">{v.sku}{!v.isActive && <span className="ml-2 rounded-full bg-line px-2 py-0.5 text-xs font-bold">INACTIVE</span>}</p>
          <p className="text-muted text-sm">{[v.size, v.color].filter(Boolean).join(" · ") || "One size"} · Price {formatCents(v.priceCents)}{v.compareAtCents ? ` (was ${formatCents(v.compareAtCents)})` : ""} · Cost {formatCents(v.costCents)}</p></div>
          <p className="font-black text-lg">{v.stock} <span className="text-sm font-medium text-muted">in stock{v.stock <= 5 ? " — low!" : ""}</span></p>
        </div>
        {canAdjustStock && <div className="mt-3"><AdminStockAdjust variantId={v.id} stock={v.stock} /></div>}
      </div>))}
    {canEdit && <AdminVariantForm productId={product.id} />}

    {product.images.length > 0 && (<><h2 className="text-xl font-bold mt-10">Gallery</h2><div className="flex gap-3 mt-3 flex-wrap">{product.images.map((img) => <img key={img.id} src={img.url} alt="" className="h-24 w-24 object-cover rounded-xl" />)}</div></>)}
  </div>);
}
