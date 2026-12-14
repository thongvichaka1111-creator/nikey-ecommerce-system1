"use client";
import { useState } from "react";
export default function HeroImage({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={broken ? "/images/placeholder.svg" : src} alt={alt} onError={() => setBroken(true)} className="h-full w-full object-cover" />;
}
