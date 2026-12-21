import { useEffect, useState } from "react";
import { Briefcase, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "../api.js";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [descriptionText, setDescriptionText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadJobs() {
    setLoading(true);
    try {
      const data = await apiRequest("/jobs");
      setJobs(data.jobs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = await apiRequest("/jobs", {
        method: "POST",
        body: JSON.stringify({ title, company, descriptionText }),
      });
      setJobs((prev) => [{ ...data.job, _count: { scans: 0 } }, ...prev]);
      setTitle("");
      setCompany("");
      setDescriptionText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await apiRequest(`/jobs/${id}`, { method: "DELETE" });
      setJobs((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Job Descriptions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Paste target job descriptions to reuse them across multiple resume scans.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="text-lg font-semibold text-slate-900">Add Job Description</h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Role Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full-Stack Node/React Developer"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Company (optional)
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Contoso"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Job Description Text
          </label>
          <textarea
            required
            rows={6}
            value={descriptionText}
            onChange={(e) => setDescriptionText(e.target.value)}
            placeholder="Paste the full job description here..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Saving..." : "Save Job Description"}
        </button>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Saved Job Descriptions</h2>

        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading job descriptions...</p>
        ) : jobs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No job descriptions saved yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-wrap items-start justify-between gap-4 py-4"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {job.title}
                      {job.company ? ` — ${job.company}` : ""}
                    </p>
                    <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-slate-600">
                      {job.descriptionText}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Added {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(job.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete job description"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
