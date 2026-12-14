import { formatPrice } from "@/lib/money";
export default function Price({ cents, compareAt }: { cents: number; compareAt?: number | null }) {
  return (<span className="flex items-baseline gap-2">
    <span className="font-bold text-accent">{formatPrice(cents)}</span>
    {compareAt && compareAt > cents ? <span className="text-sm text-muted line-through">{formatPrice(compareAt)}</span> : null}
  </span>);
}
