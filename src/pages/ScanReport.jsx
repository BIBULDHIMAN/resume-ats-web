import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Loader2,
  XCircle,
} from "lucide-react";
import { apiRequest } from "../api.js";
import { ScoreRing } from "../components/ScoreBadge.jsx";

const CATEGORY_LABELS = {
  skillsMatch: "Skills Match",
  experienceRelevance: "Experience Relevance",
  keywordMatch: "Keyword Match",
  formattingReadability: "Formatting & Readability",
};

export default function ScanReport() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    apiRequest(`/scans/${id}`)
      .then((data) => setScan(data.scan))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="glass-card flex items-center gap-3 rounded-2xl p-6 text-sm text-purple-200">
        <Loader2 className="h-4 w-4 animate-spin text-fuchsia-400" />
        Loading scan report...
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-sm text-rose-100">
          {error || "Report not found."}
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-fuchsia-300 hover:text-fuchsia-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workspace
        </Link>
      </div>
    );
  }

  const categories = Object.entries(scan.categoryScores || {});

  return (
    <div className="space-y-6 pb-8">
      <Link
        to="/"
        className="animate-fade-up inline-flex items-center gap-1.5 rounded-full border border-purple-300/20 bg-purple-950/50 px-3.5 py-1.5 text-xs font-medium text-purple-200 transition hover:border-fuchsia-400/40 hover:bg-purple-900/40 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Workspace
      </Link>

      {/* Header */}
      <section className="glass-card animate-fade-up delay-75 flex flex-wrap items-center justify-between gap-6 rounded-2xl p-6 sm:p-7">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {scan.resume.title}{" "}
            <span className="text-fuchsia-400">→</span>{" "}
            {scan.jobDescription.title}
          </h1>
          <p className="mt-1.5 text-xs text-purple-200/65">
            {scan.jobDescription.company ? `${scan.jobDescription.company} • ` : ""}
            Scanned {new Date(scan.createdAt).toLocaleString()}
          </p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-purple-100/85">
            {scan.summary}
          </p>
        </div>

        <div className="shrink-0">
          <ScoreRing score={scan.overallScore} />
        </div>
      </section>

      {/* Category breakdown */}
      <section className="glass-card animate-fade-up delay-150 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white">Score Breakdown</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {categories.map(([key, value], idx) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-purple-100/85">
                  {CATEGORY_LABELS[key] || key}
                </span>
                <span className="font-semibold text-white">{value}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-purple-950/70 ring-1 ring-purple-400/15">
                <div
                  className="animate-bar-grow h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-400 to-fuchsia-400 shadow-[0_0_12px_rgba(217,70,239,0.5)]"
                  style={{
                    width: `${Math.max(0, Math.min(100, value))}%`,
                    animationDelay: `${160 + idx * 90}ms`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Skills */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="glass-card animate-fade-up delay-225 rounded-2xl p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            Matched Skills ({scan.matchedSkills.length})
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {scan.matchedSkills.length === 0 ? (
              <p className="text-sm text-purple-200/65">None detected.</p>
            ) : (
              scan.matchedSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25"
                >
                  {skill}
                </span>
              ))
            )}
          </div>
        </section>

        <section className="glass-card animate-fade-up delay-225 rounded-2xl p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <XCircle className="h-5 w-5 text-rose-400" />
            Missing Skills ({scan.missingSkills.length})
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {scan.missingSkills.length === 0 ? (
              <p className="text-sm text-purple-200/65">No major gaps detected.</p>
            ) : (
              scan.missingSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-200 transition hover:bg-rose-500/25"
                >
                  {skill}
                </span>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Suggestions */}
      <section className="glass-card animate-fade-up delay-300 rounded-2xl p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          <Lightbulb className="h-5 w-5 text-amber-300" />
          Improvement Tips
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm text-purple-100/85">
          {scan.suggestions.map((tip, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-purple-300/10 bg-purple-950/35 px-3.5 py-2.5"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.9)]" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Formatting checks */}
      <section className="glass-card animate-fade-up delay-375 rounded-2xl p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          <AlertTriangle className="h-5 w-5 text-amber-300" />
          Formatting & ATS Checks
        </h2>
        {scan.formattingIssues.length === 0 ? (
          <p className="mt-3 text-sm text-emerald-300">
            No obvious formatting issues detected.
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5 text-sm text-purple-100/85">
            {scan.formattingIssues.map((issue, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-amber-400/15 bg-amber-500/10 px-3.5 py-2.5"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
