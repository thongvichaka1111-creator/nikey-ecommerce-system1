"use client";
import { useState } from "react";
import { toast } from "@/components/Toast";
// Shown only after the customer received this product (server checks the
// delivered-order rule); the API enforces it again.
export default function ReviewForm({ slug, existing }: { slug: string; existing?: { rating: number; comment?: string | null } | null }) {
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true); setMsg("");
    const res = await fetch(`/api/products/${slug}/reviews`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, comment: comment.trim() || undefined }) });
    setBusy(false);
    if (!res.ok) { let m = "Could not save your review."; try { m = (await res.json()).error || m; } catch { /* keep default */ } setMsg(m); return; }
    setMsg("Thank you — your review is saved.");
    toast("Review saved");
  }
  return (<div className="card p-5 mt-4">
    <h3 className="font-bold">{existing ? "Your review" : "Write a review"}</h3>
    <div className="flex gap-1 mt-3" role="radiogroup" aria-label="Your rating">{[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className={`h-11 w-11 rounded-full border text-xl ${rating >= n ? "bg-ink text-white" : "bg-white"}`}>★</button>))}
    </div>
    <label className="block mt-3 text-sm font-semibold" htmlFor="review-comment">Your review (optional)</label>
    <textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} placeholder="How was the fit, quality and delivery?" className="input mt-1" />
    <button onClick={submit} disabled={busy} className="btn btn-accent mt-4">{busy ? "Saving…" : existing ? "Update review" : "Submit review"}</button>
    {msg && <p role="status" className="mt-2 font-semibold text-accent">{msg}</p>}
  </div>);
}
