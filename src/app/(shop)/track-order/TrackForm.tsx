"use client";
import { useState } from "react";
export default function TrackForm({ initialCode, initialPhone }: { initialCode: string; initialPhone: string }) {
  const [code, setCode] = useState(initialCode);
  const [phone, setPhone] = useState(initialPhone);
  return (<form className="flex flex-wrap gap-2 mt-6" method="get">
    <input name="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Order code, e.g. NK-2026-000123" className="input max-w-md" required aria-label="Order code" />
    <input name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone used for the order" className="input max-w-xs" required inputMode="tel" aria-label="Phone number" />
    <button className="btn btn-accent">Track</button>
  </form>);
}
