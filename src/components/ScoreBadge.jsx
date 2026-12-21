export default function ScoreBadge({ score, size = "md" }) {
  const color =
    score >= 80
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : score >= 60
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-rose-50 text-rose-700 border-rose-200";

  const sizeClass =
    size === "lg"
      ? "px-4 py-2 text-2xl font-bold"
      : "px-2.5 py-1 text-sm font-semibold";

  return (
    <span className={`inline-flex items-center rounded-full border ${color} ${sizeClass}`}>
      {score}/100
    </span>
  );
}
