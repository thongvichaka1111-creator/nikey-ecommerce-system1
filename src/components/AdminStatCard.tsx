export default function AdminStatCard({ label, labelKm, value, sub, href }: { label: string; labelKm?: string; value: string; sub?: string; href?: string }) {
  const inner = (
    <>
      <p className="text-muted text-sm font-medium">{label}{labelKm ? <span className="font-khmer"> · {labelKm}</span> : null}</p>
      <p className="text-3xl font-black mt-1">{value}</p>
      {sub ? <p className="text-muted text-sm mt-1">{sub}</p> : null}
    </>
  );
  return href ? (
    <a href={href} className="card p-5 block hover:border-accent transition">{inner}</a>
  ) : (
    <div className="card p-5">{inner}</div>
  );
}
