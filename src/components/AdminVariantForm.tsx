"use client";
import { useState } from "react";

// Add a variant (size / colour / price / cost / stock) to a product.
// Posts to /api/admin/products/[id]/variants.
export default function AdminVariantForm({ productId }: { productId: string }) {
  const [sku, setSku] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [price, setPrice] = useState("");
  const [compareAt, setCompareAt] = useState("");
  const [cost, setCost] = useState("");
  const [stock, setStock] = useState("0");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (!sku.trim()) { setMsg("SKU is required."); return; }
    const priceCents = Math.round(parseFloat(price || "0") * 100);
    if (!Number.isFinite(priceCents) || priceCents < 0) { setMsg("Enter a valid price."); return; }
    setBusy(true); setMsg("");
    const res = await fetch(`/api/admin/products/${productId}/variants`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sku: sku.trim(), size: size || undefined, color: color || undefined, priceCents, compareAtCents: compareAt ? Math.round(parseFloat(compareAt) * 100) : undefined, costCents: cost ? Math.round(parseFloat(cost) * 100) : 0, stock: parseInt(stock || "0", 10) }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data.error || "Could not add variant"); setBusy(false); return; }
    window.location.reload();
  }
  return (
    <div className="card p-5 mt-4">
      <h3 className="font-bold">Add variant · បន្ថែមប្រភេទ</h3>
      <div className="grid sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
        <label className="text-sm font-semibold">SKU*<input value={sku} onChange={(e) => setSku(e.target.value)} className="input mt-1" placeholder="NK-SHOE-42-BLK" /></label>
        <label className="text-sm font-semibold">Size<input value={size} onChange={(e) => setSize(e.target.value)} className="input mt-1" placeholder="42 / M" /></label>
        <label className="text-sm font-semibold">Colour<input value={color} onChange={(e) => setColor(e.target.value)} className="input mt-1" placeholder="Black" /></label>
        <label className="text-sm font-semibold">Price ($) *<input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="input mt-1" placeholder="49.00" /></label>
        <label className="text-sm font-semibold">Compare-at ($)<input type="number" min="0" step="0.01" value={compareAt} onChange={(e) => setCompareAt(e.target.value)} className="input mt-1" placeholder="69.00" /></label>
        <label className="text-sm font-semibold">Cost ($) — for profit<input type="number" min="0" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} className="input mt-1" placeholder="25.00" /></label>
        <label className="text-sm font-semibold">Stock<input type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} className="input mt-1" /></label>
      </div>
      <button disabled={busy} onClick={submit} className="btn btn-accent mt-4 disabled:opacity-50">Add variant · បន្ថែម</button>
      {msg && <p role="status" className="text-red-600 text-sm mt-2">{msg}</p>}
    </div>
  );
}
