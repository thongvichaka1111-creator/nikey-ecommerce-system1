"use client";
import { useState } from "react";
export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  const list = images.length ? images : ["/images/placeholder.svg"];
  const current = broken[active] ? "/images/placeholder.svg" : list[active];
  return (<div>
    <div className="rounded-[20px] overflow-hidden bg-line/40 aspect-[4/5]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={active} src={current} alt={alt} onError={() => setBroken((b) => ({ ...b, [active]: true }))} className="h-full w-full object-cover" />
    </div>
    {list.length > 1 && <div className="flex gap-2 mt-3 overflow-x-auto pb-1">{list.map((src, i) => (
      <button key={i} type="button" onClick={() => setActive(i)} aria-label={`View photo ${i + 1}`} className={`h-20 w-20 shrink-0 rounded-xl overflow-hidden border-2 ${i === active ? "border-accent" : "border-line"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={broken[i] ? "/images/placeholder.svg" : src} alt={`${alt} photo ${i + 1}`} onError={() => setBroken((b) => ({ ...b, [i]: true }))} className="h-full w-full object-cover" />
      </button>))}
    </div>}
  </div>);
}
