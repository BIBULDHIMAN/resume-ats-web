import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  XCircle,
} from "lucide-react";
import { apiRequest } from "../api.js";
import ScoreBadge from "../components/ScoreBadge.jsx";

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
    apiRequest(`/scans/${id}`)
      .then((data) => setScan(data.scan))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading scan report...</p>;
  }

  if (error || !scan) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error || "Report not found."}
        </div>
        <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const categories = Object.entries(scan.categoryScores || {});

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {scan.resume.title} → {scan.jobDescription.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {scan.jobDescription.company ? `${scan.jobDescription.company} • ` : ""}
            Scanned {new Date(scan.createdAt).toLocaleString()}
          </p>
          <p className="mt-4 max-w-3xl text-sm text-slate-700">{scan.summary}</p>
        </div>

        <ScoreBadge score={scan.overallScore} size="lg" />
      </section>

      {/* Category breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Score Breakdown</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {categories.map(([key, value]) => (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">
                  {CATEGORY_LABELS[key] || key}
                </span>
                <span className="font-semibold text-slate-900">{value}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Skills */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Matched Skills ({scan.matchedSkills.length})
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {scan.matchedSkills.length === 0 ? (
              <p className="text-sm text-slate-500">None detected.</p>
            ) : (
              scan.matchedSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800"
                >
                  {skill}
                </span>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <XCircle className="h-5 w-5 text-rose-600" />
            Missing Skills ({scan.missingSkills.length})
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {scan.missingSkills.length === 0 ? (
              <p className="text-sm text-slate-500">No major gaps detected.</p>
            ) : (
              scan.missingSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800"
                >
                  {skill}
                </span>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Suggestions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          Improvement Tips
        </h2>
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          {scan.suggestions.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Formatting checks */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Formatting & ATS Checks
        </h2>
        {scan.formattingIssues.length === 0 ? (
          <p className="mt-3 text-sm text-emerald-700">
            No obvious formatting issues detected.
          </p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            {scan.formattingIssues.map((issue, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
