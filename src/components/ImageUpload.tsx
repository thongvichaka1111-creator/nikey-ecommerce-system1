"use client";
import { useState } from "react";
export default function ImageUpload({ endpoint, onUploaded, label = "Upload photo" }: { endpoint: string; onUploaded: (url: string) => void; label?: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Only JPEG, PNG or WebP"); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image must be 5 MB or smaller"); return; }
    setBusy(true); setError("");
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch(endpoint, { method: "POST", body: fd });
    const data = await res.json(); setBusy(false);
    if (!res.ok) { setError(data.error || "Upload failed"); return; }
    onUploaded(data.url);
  }
  return (<div><label className="btn cursor-pointer">{busy ? "Uploading…" : label}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onChange} /></label>{error && <p className="text-red-600 text-sm mt-2">{error}</p>}</div>);
}
