import { t, type Locale } from "@/lib/i18n";
export default function RatingStars({ rating, count, locale = "EN" }: { rating: number; count?: number; locale?: Locale | string }) {
  const s = t((locale === "KM" ? "KM" : "EN") as Locale);
  return (<span className="text-sm" aria-label={`Rated ${rating} out of 5`}>
    {"★".repeat(Math.round(rating))}{"☆".repeat(5 - Math.round(rating))}
    {count === undefined ? null : count === 0 ? <span className="text-muted"> — {s.noRating}</span> : <span className="text-muted"> ({count})</span>}
  </span>);
}
