"use client";
import { useState } from "react";
import ImageUpload from "@/components/ImageUpload";
export default function ProductForm({ categories, brands, product }: { categories: any[]; brands: any[]; product?: any }) {
  const [nameEn, setNameEn] = useState(product?.nameEn ?? "");
  const [nameKm, setNameKm] = useState(product?.nameKm ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [brandId, setBrandId] = useState(product?.brandId ?? "");
  const [descriptionEn, setDescriptionEn] = useState(product?.descriptionEn ?? "");
  const [descriptionKm, setDescriptionKm] = useState(product?.descriptionKm ?? "");
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    if (!nameEn.trim() || !nameKm.trim()) { setMsg("Name in English and Khmer are both required."); return; }
    if (!categoryId) { setMsg("Choose a category."); return; }
    setBusy(true); setMsg("");
    const url = product ? `/api/admin/products/${product.id}` : "/api/admin/products";
    const res = await fetch(url, { method: product ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nameEn: nameEn.trim(), nameKm: nameKm.trim(), categoryId, brandId: brandId || undefined, descriptionEn: descriptionEn || undefined, descriptionKm: descriptionKm || undefined, isFeatured, isActive, imageUrl: imageUrl || undefined }) });
    const data = await res.json().catch(() => ({})); setBusy(false);
    if (!res.ok) { setMsg(data.error || "Save failed"); return; }
    setMsg("Saved.");
    if (!product && data.id) window.location.href = `/admin/products/${data.id}`;
  }
  return (<div className="card p-6 mt-6 space-y-4 max-w-2xl">
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="text-sm font-semibold">Name (EN)*<input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="input mt-1" /></label>
      <label className="text-sm font-semibold">ឈ្មោះ (ខ្មែរ)*<input value={nameKm} onChange={(e) => setNameKm(e.target.value)} className="input mt-1" /></label>
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="text-sm font-semibold">Category
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input mt-1">{categories.map((c: any) => <option key={c.id} value={c.id}>{c.nameEn} · {c.nameKm}</option>)}</select></label>
      <label className="text-sm font-semibold">Brand
        <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="input mt-1"><option value="">No brand</option>{brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
    </div>
    <label className="text-sm font-semibold">Description (EN)<textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className="input mt-1 h-24 py-3" /></label>
    <label className="text-sm font-semibold">ការពិពណ៌នា (ខ្មែរ)<textarea value={descriptionKm} onChange={(e) => setDescriptionKm(e.target.value)} className="input mt-1 h-24 py-3" /></label>
    <div className="flex gap-6">
      <label className="text-sm font-semibold inline-flex items-center gap-2"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-5 w-5 accent-[#059669]" /> Featured</label>
      <label className="text-sm font-semibold inline-flex items-center gap-2"><input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-5 w-5 accent-[#059669]" /> Active in shop</label>
    </div>
    <label className="text-sm font-semibold">Image</label>{imageUrl && <img src={imageUrl} alt="" className="h-32 w-32 object-cover rounded-xl" />}
    {product ? <ImageUpload endpoint={`/api/admin/products/${product.id}/image`} label="Upload image" onUploaded={(u) => setImageUrl(u)} /> : <p className="text-muted text-sm">Save the product first — then you can upload its image on the edit page.</p>}
    <p className="text-muted text-sm">JPEG, PNG or WebP, up to 5 MB.</p>
    <button onClick={save} disabled={busy} className="btn btn-accent disabled:opacity-50">{busy ? "Saving…" : "Save · រក្សាទុក"}</button>{msg && <p role="status" className="text-accent font-semibold">{msg}</p>}
  </div>);
}
