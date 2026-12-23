import { useEffect, useState } from "react";

export default function ScoreBadge({ score, size = "md" }) {
  const color =
    score >= 80
      ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/35 shadow-emerald-500/15"
      : score >= 60
      ? "bg-amber-500/15 text-amber-200 border-amber-400/35 shadow-amber-500/15"
      : "bg-rose-500/15 text-rose-200 border-rose-400/35 shadow-rose-500/15";

  const sizeClass =
    size === "lg"
      ? "px-4 py-2 text-2xl font-bold"
      : "px-3 py-1 text-xs font-semibold";

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-lg ${color} ${sizeClass}`}
    >
      {score}/100
    </span>
  );
}

export function ScoreRing({ score = 0, size = 132, strokeWidth = 10 }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimatedScore(clamped));
    return () => cancelAnimationFrame(id);
  }, [clamped]);

  const offset = circumference - (animatedScore / 100) * circumference;
  const strokeColor =
    clamped >= 80 ? "#34d399" : clamped >= 60 ? "#fbbf24" : "#fb7185";
  const labelText =
    clamped >= 80 ? "Strong Match" : clamped >= 60 ? "Good Match" : "Needs Work";

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90 drop-shadow-[0_0_18px_rgba(168,85,247,0.35)]"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(192,132,252,0.16)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold tracking-tight text-white">
          {clamped}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-purple-200/75">
          {labelText}
        </span>
      </div>
    </div>
  );
}
