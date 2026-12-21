import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Briefcase, FileText, Sparkles, Trash2 } from "lucide-react";
import { apiRequest } from "../api.js";
import ScoreBadge from "../components/ScoreBadge.jsx";

export default function Dashboard() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [scans, setScans] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [jobId, setJobId] = useState("");
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");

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
      if (resumeData.resumes.length && !resumeId) {
        setResumeId(resumeData.resumes[0].id);
      }
      if (jobData.jobs.length && !jobId) {
        setJobId(jobData.jobs[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleRunScan(e) {
    e.preventDefault();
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

  async function handleDeleteScan(id) {
    try {
      await apiRequest(`/scans/${id}`, { method: "DELETE" });
      setScans((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const avgScore =
    scans.length > 0
      ? Math.round(scans.reduce((sum, s) => sum + s.overallScore, 0) / scans.length)
      : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pick a resume and job description to run an AI-powered ATS check.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Summary stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Resumes</span>
            <FileText className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{resumes.length}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Job Descriptions</span>
            <Briefcase className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{jobs.length}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Average ATS Score</span>
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {avgScore !== null ? `${avgScore}/100` : "—"}
          </p>
        </div>
      </div>

      {/* New scan card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Run a New ATS Scan</h2>
        <p className="mt-1 text-sm text-slate-500">
          Gemini will compare your resume against the job description and give tailored feedback.
        </p>

        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading your resumes and jobs...</p>
        ) : resumes.length === 0 || jobs.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
            {resumes.length === 0 && (
              <p>
                First,{" "}
                <Link to="/resumes" className="font-medium text-indigo-600 hover:underline">
                  upload a resume (.pdf or .docx)
                </Link>
                .
              </p>
            )}
            {jobs.length === 0 && (
              <p className="mt-1">
                Then,{" "}
                <Link to="/jobs" className="font-medium text-indigo-600 hover:underline">
                  add a job description
                </Link>
                .
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleRunScan} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Resume
              </label>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.fileName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Job Description
              </label>
              <select
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
                disabled={scanning}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {scanning ? "Analyzing with Gemini..." : "Analyze Match"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Recent scans */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Recent Scans</h2>

        {scans.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No scans yet. Run your first ATS check above.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {scans.map((scan) => (
              <div
                key={scan.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <Link
                    to={`/scans/${scan.id}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {scan.resume.title} → {scan.jobDescription.title}
                    {scan.jobDescription.company
                      ? ` (${scan.jobDescription.company})`
                      : ""}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {new Date(scan.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <ScoreBadge score={scan.overallScore} />
                  <Link
                    to={`/scans/${scan.id}`}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    View <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    onClick={() => handleDeleteScan(scan.id)}
                    title="Delete scan"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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
