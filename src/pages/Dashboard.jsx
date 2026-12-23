import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Download,
  FileText,
  History,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { apiRequest, downloadResumeFile } from "../api.js";
import ScoreBadge from "../components/ScoreBadge.jsx";

function AnimatedNumber({ value, suffix = "" }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === null || value === undefined) return;
    const target = Number(value) || 0;
    const duration = 550;
    const start = performance.now();
    let raf;

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  if (value === null || value === undefined) return <>—</>;
  return (
    <>
      {display}
      {suffix}
    </>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  // Core data
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  // Scan selection & state
  const [resumeId, setResumeId] = useState("");
  const [jobId, setJobId] = useState("");
  const [scanning, setScanning] = useState(false);

  // Resume upload form state
  const [resumeTitle, setResumeTitle] = useState("");
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Job form state
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [descriptionText, setDescriptionText] = useState("");
  const [savingJob, setSavingJob] = useState(false);

  // Feedback
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  function showToast(msg) {
    setToast(msg);
  }

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [resumeData, jobData, scanData] = await Promise.all([
        apiRequest("/resumes"),
        apiRequest("/jobs"),
        apiRequest("/scans"),
      ]);
      setResumes(resumeData.resumes);
      setJobs(jobData.jobs);
      setScans(scanData.scans);
      setResumeId((prev) =>
        prev && resumeData.resumes.some((r) => r.id === prev)
          ? prev
          : resumeData.resumes[0]?.id || ""
      );
      setJobId((prev) =>
        prev && jobData.jobs.some((j) => j.id === prev)
          ? prev
          : jobData.jobs[0]?.id || ""
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Support scrolling to #scan / #resumes / #jobs / #history from links or redirects
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  }, [location.hash, loading]);

  async function handleRunScan(e) {
    e.preventDefault();
    if (!resumeId || !jobId) return;
    setError("");
    setScanning(true);
    try {
      const data = await apiRequest("/scans", {
        method: "POST",
        body: JSON.stringify({ resumeId, jobDescriptionId: jobId }),
      });
      navigate(`/scans/${data.scan.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setScanning(false);
    }
  }

  async function handleUploadResume(e) {
    e.preventDefault();
    if (!file) {
      setError("Please select a .pdf or .docx file.");
      return;
    }

    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (resumeTitle.trim()) {
        formData.append("title", resumeTitle.trim());
      }

      const data = await apiRequest("/resumes", {
        method: "POST",
        body: formData,
      });

      const created = { ...data.resume, _count: { scans: 0 } };
      setResumes((prev) => [created, ...prev]);
      setResumeId(created.id);
      setResumeTitle("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      showToast("Resume uploaded and selected for scanning.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleDropFile(e) {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    const lower = dropped.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx")) {
      setError("Only .pdf and .docx files are supported.");
      return;
    }
    setError("");
    setFile(dropped);
  }

  async function handleDeleteResume(id) {
    setError("");
    try {
      await apiRequest(`/resumes/${id}`, { method: "DELETE" });
      setResumes((prev) => {
        const next = prev.filter((r) => r.id !== id);
        if (resumeId === id) {
          setResumeId(next[0]?.id || "");
        }
        return next;
      });
      setScans((prev) => prev.filter((s) => s.resumeId !== id && s.resume?.id !== id));
      showToast("Resume deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDownloadResume(resume) {
    setError("");
    try {
      await downloadResumeFile(resume.id, resume.fileName);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateJob(e) {
    e.preventDefault();
    setError("");
    setSavingJob(true);
    try {
      const data = await apiRequest("/jobs", {
        method: "POST",
        body: JSON.stringify({
          title: jobTitle,
          company,
          descriptionText,
        }),
      });
      const created = { ...data.job, _count: { scans: 0 } };
      setJobs((prev) => [created, ...prev]);
      setJobId(created.id);
      setJobTitle("");
      setCompany("");
      setDescriptionText("");
      showToast("Job description saved and selected for scanning.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingJob(false);
    }
  }

  async function handleDeleteJob(id) {
    setError("");
    try {
      await apiRequest(`/jobs/${id}`, { method: "DELETE" });
      setJobs((prev) => {
        const next = prev.filter((j) => j.id !== id);
        if (jobId === id) {
          setJobId(next[0]?.id || "");
        }
        return next;
      });
      setScans(
        (prev) => prev.filter((s) => s.jobDescriptionId !== id && s.jobDescription?.id !== id)
      );
      showToast("Job description deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteScan(id) {
    setError("");
    try {
      await apiRequest(`/scans/${id}`, { method: "DELETE" });
      setScans((prev) => prev.filter((s) => s.id !== id));
      showToast("Scan deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  const avgScore =
    scans.length > 0
      ? Math.round(scans.reduce((sum, s) => sum + s.overallScore, 0) / scans.length)
      : null;

  const canScan = Boolean(resumeId && jobId && !scanning);

  return (
    <div className="space-y-8 pb-8">
      {/* Hero header */}
      <section className="animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-xs font-medium text-fuchsia-200">
            <Sparkles className="h-3.5 w-3.5" />
            All-in-One AI Workspace
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Match your resume with{" "}
            <span className="bg-gradient-to-r from-violet-300 via-purple-300 to-fuchsia-300 bg-clip-text text-transparent">
              precision
            </span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-purple-200/75">
            Upload resumes, save target roles, and run Gemini-powered ATS scans—all from one single page.
          </p>
        </div>
      </section>

      {/* Alerts / Toast */}
      {error && (
        <div className="animate-slide-in flex items-center justify-between gap-3 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-sm text-rose-100 backdrop-blur-md">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="cursor-pointer rounded-lg p-1 text-rose-200/80 hover:bg-rose-500/20 hover:text-white"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {toast && (
        <div className="animate-slide-in fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-purple-300/30 bg-[#1a0d36]/95 px-4 py-3 text-sm font-medium text-purple-50 shadow-2xl shadow-purple-950/80 backdrop-blur-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Summary stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card glass-card-hover animate-fade-up delay-75 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-purple-200/70">
              Resumes
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            <AnimatedNumber value={resumes.length} />
          </p>
        </div>

        <div className="glass-card glass-card-hover animate-fade-up delay-150 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-purple-200/70">
              Job Descriptions
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/20 text-fuchsia-300">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            <AnimatedNumber value={jobs.length} />
          </p>
        </div>

        <div className="glass-card glass-card-hover animate-fade-up delay-225 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-purple-200/70">
              Average ATS Score
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/25 text-purple-200">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            <AnimatedNumber value={avgScore} suffix="/100" />
          </p>
        </div>
      </section>

      {/* Run a New ATS Scan */}
      <section
        id="scan"
        className={`glass-card animate-fade-up delay-150 rounded-2xl p-6 sm:p-7 ${
          scanning ? "animate-pulse-glow" : ""
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-purple-700/40">
                <Sparkles className="h-4 w-4" />
              </span>
              Run a New ATS Scan
            </h2>
            <p className="mt-1 text-sm text-purple-200/70">
              Select a resume and job description below—or click any item in your lists to load it here.
            </p>
          </div>
          {scans.length > 0 && (
            <span className="rounded-full border border-purple-300/20 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-200">
              {scans.length} scan{scans.length === 1 ? "" : "s"} completed
            </span>
          )}
        </div>

        {loading ? (
          <div className="mt-5 flex items-center gap-2.5 text-sm text-purple-200/70">
            <Loader2 className="h-4 w-4 animate-spin text-fuchsia-400" />
            Loading your resumes and jobs...
          </div>
        ) : resumes.length === 0 || jobs.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-purple-400/30 bg-purple-950/35 p-4 text-sm text-purple-100/85">
            {resumes.length === 0 && (
              <p>
                1. Upload a resume (`.pdf` or `.docx`) in the{" "}
                <a
                  href="#resumes"
                  className="font-semibold text-fuchsia-300 underline decoration-fuchsia-400/40 underline-offset-2 hover:text-fuchsia-200"
                >
                  Resumes section below
                </a>
                .
              </p>
            )}
            {jobs.length === 0 && (
              <p className={resumes.length === 0 ? "mt-1.5" : ""}>
                {resumes.length === 0 ? "2." : "1."} Add a target role in the{" "}
                <a
                  href="#jobs"
                  className="font-semibold text-fuchsia-300 underline decoration-fuchsia-400/40 underline-offset-2 hover:text-fuchsia-200"
                >
                  Job Descriptions section below
                </a>
                .
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleRunScan} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-purple-200/80">
                Resume
              </label>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                required
                className="input-purple px-3.5 py-2.5 text-sm"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.fileName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-purple-200/80">
                Job Description
              </label>
              <select
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                required
                className="input-purple px-3.5 py-2.5 text-sm"
              >
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                    {j.company ? ` — ${j.company}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={!canScan}
                className="btn-purple flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {scanning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing with Gemini...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analyze Match
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Unified Side-by-Side Workspace: Resumes + Job Descriptions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Resumes Panel */}
        <section
          id="resumes"
          className="glass-card animate-fade-up delay-225 flex flex-col gap-5 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <FileText className="h-5 w-5 text-violet-300" />
                Resumes
              </h2>
              <p className="mt-0.5 text-xs text-purple-200/65">
                Upload .pdf or .docx (max 5 MB). Click a saved resume to select it for scanning.
              </p>
            </div>
            <span className="rounded-full border border-purple-300/20 bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-100">
              {resumes.length}
            </span>
          </div>

          <form onSubmit={handleUploadResume} className="space-y-3">
            <input
              type="text"
              value={resumeTitle}
              onChange={(e) => setResumeTitle(e.target.value)}
              placeholder="Optional label (e.g. Frontend Engineer v2)"
              className="input-purple px-3.5 py-2 text-sm"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDropFile}
              onClick={() => fileInputRef.current?.click()}
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition ${
                dragging
                  ? "scale-[1.01] border-fuchsia-400 bg-fuchsia-500/15 shadow-lg shadow-fuchsia-700/20"
                  : file
                  ? "border-emerald-400/50 bg-emerald-500/10"
                  : "border-purple-400/35 bg-purple-950/30 hover:border-purple-300/60 hover:bg-purple-900/25"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <span
                className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl transition duration-300 ${
                  dragging
                    ? "scale-110 bg-fuchsia-500/30 text-fuchsia-200"
                    : file
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-purple-500/20 text-purple-200 group-hover:-translate-y-0.5"
                }`}
              >
                <Upload className="h-5 w-5" />
              </span>
              {file ? (
                <p className="text-sm font-medium text-emerald-200">
                  {file.name}{" "}
                  <span className="text-xs text-emerald-300/75">
                    ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                </p>
              ) : (
                <>
                  <p className="text-sm font-medium text-purple-100">
                    Drop your resume here or{" "}
                    <span className="text-fuchsia-300 underline decoration-fuchsia-400/40 underline-offset-2">
                      browse
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-purple-300/60">PDF or DOCX • max 5 MB</p>
                </>
              )}
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="btn-purple inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload Resume
                </>
              )}
            </button>
          </form>

          {/* Saved resumes list */}
          <div className="space-y-2.5 border-t border-purple-400/15 pt-4">
            {loading ? (
              <p className="text-xs text-purple-200/60">Loading resumes...</p>
            ) : resumes.length === 0 ? (
              <p className="text-xs text-purple-200/60">No resumes uploaded yet.</p>
            ) : (
              resumes.map((resume) => {
                const selected = resume.id === resumeId;
                return (
                  <div
                    key={resume.id}
                    onClick={() => setResumeId(resume.id)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                      selected
                        ? "border-fuchsia-400/55 bg-purple-500/20 shadow-md shadow-purple-800/30"
                        : "border-purple-300/15 bg-purple-950/35 hover:border-purple-300/35 hover:bg-purple-900/30"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          selected
                            ? "bg-fuchsia-500/30 text-fuchsia-200"
                            : "bg-purple-800/40 text-purple-300"
                        }`}
                      >
                        {selected ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {resume.title}
                        </p>
                        <p className="truncate text-xs text-purple-200/65">
                          {resume.fileName} • {(resume.sizeBytes / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex shrink-0 items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => handleDownloadResume(resume)}
                        title="Download resume"
                        className="cursor-pointer rounded-lg p-1.5 text-purple-200/75 transition hover:bg-purple-500/20 hover:text-white"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteResume(resume.id)}
                        title="Delete resume"
                        className="cursor-pointer rounded-lg p-1.5 text-purple-200/60 transition hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Job Descriptions Panel */}
        <section
          id="jobs"
          className="glass-card animate-fade-up delay-300 flex flex-col gap-5 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Briefcase className="h-5 w-5 text-fuchsia-300" />
                Job Descriptions
              </h2>
              <p className="mt-0.5 text-xs text-purple-200/65">
                Save target roles once and reuse them across scans. Click a role to select it.
              </p>
            </div>
            <span className="rounded-full border border-purple-300/20 bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-100">
              {jobs.length}
            </span>
          </div>

          <form onSubmit={handleCreateJob} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Role title *"
                className="input-purple px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company (optional)"
                className="input-purple px-3.5 py-2 text-sm"
              />
            </div>

            <textarea
              required
              rows={4}
              value={descriptionText}
              onChange={(e) => setDescriptionText(e.target.value)}
              placeholder="Paste the full job description here (min 30 characters)..."
              className="input-purple resize-none px-3.5 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={savingJob}
              className="btn-purple inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingJob ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Save Job Description
                </>
              )}
            </button>
          </form>

          {/* Saved jobs list */}
          <div className="space-y-2.5 border-t border-purple-400/15 pt-4">
            {loading ? (
              <p className="text-xs text-purple-200/60">Loading job descriptions...</p>
            ) : jobs.length === 0 ? (
              <p className="text-xs text-purple-200/60">No job descriptions saved yet.</p>
            ) : (
              jobs.map((job) => {
                const selected = job.id === jobId;
                return (
                  <div
                    key={job.id}
                    onClick={() => setJobId(job.id)}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3 transition ${
                      selected
                        ? "border-fuchsia-400/55 bg-purple-500/20 shadow-md shadow-purple-800/30"
                        : "border-purple-300/15 bg-purple-950/35 hover:border-purple-300/35 hover:bg-purple-900/30"
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          selected
                            ? "bg-fuchsia-500/30 text-fuchsia-200"
                            : "bg-purple-800/40 text-purple-300"
                        }`}
                      >
                        {selected ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Briefcase className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {job.title}
                          {job.company ? ` — ${job.company}` : ""}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-purple-200/65">
                          {job.descriptionText}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteJob(job.id);
                      }}
                      title="Delete job description"
                      className="shrink-0 cursor-pointer rounded-lg p-1.5 text-purple-200/60 transition hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Recent Scans History */}
      <section
        id="history"
        className="glass-card animate-fade-up delay-375 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <History className="h-5 w-5 text-violet-300" />
            Recent Scans
          </h2>
          {scans.length > 0 && (
            <span className="text-xs text-purple-200/60">
              Click any scan for full breakdown
            </span>
          )}
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-purple-200/65">Loading scan history...</p>
        ) : scans.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-purple-400/25 bg-purple-950/25 px-4 py-6 text-center text-sm text-purple-200/65">
            No scans yet. Pick a resume and job description above and hit{" "}
            <span className="font-semibold text-fuchsia-300">Analyze Match</span>.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {scans.map((scan) => (
              <div
                key={scan.id}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-purple-300/15 bg-purple-950/35 px-4 py-3.5 transition hover:border-fuchsia-400/40 hover:bg-purple-900/30"
              >
                <div className="min-w-0">
                  <Link
                    to={`/scans/${scan.id}`}
                    className="font-semibold text-white transition group-hover:text-fuchsia-200"
                  >
                    {scan.resume.title} → {scan.jobDescription.title}
                    {scan.jobDescription.company
                      ? ` (${scan.jobDescription.company})`
                      : ""}
                  </Link>
                  <p className="mt-0.5 text-xs text-purple-200/60">
                    {new Date(scan.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <ScoreBadge score={scan.overallScore} />
                  <Link
                    to={`/scans/${scan.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-purple-300/25 bg-purple-500/15 px-3 py-1.5 text-xs font-medium text-purple-100 transition hover:border-fuchsia-300/50 hover:bg-purple-500/30 hover:text-white"
                  >
                    View
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeleteScan(scan.id)}
                    title="Delete scan"
                    className="cursor-pointer rounded-lg p-1.5 text-purple-200/60 transition hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
