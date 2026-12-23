import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Briefcase, FileText, History, LogOut, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const SECTION_LINKS = [
  { id: "scan", label: "Scan", icon: Sparkles },
  { id: "resumes", label: "Resumes", icon: FileText },
  { id: "jobs", label: "Jobs", icon: Briefcase },
  { id: "history", label: "History", icon: History },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  function scrollToSection(id) {
    if (!isHome) {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0b0618] text-purple-50">
      {/* Ambient purple aurora backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="bg-grid-purple absolute inset-0 opacity-70" />
        <div className="orb-a absolute -left-24 -top-24 h-96 w-96 rounded-full bg-purple-600/30 blur-[110px]" />
        <div className="orb-b absolute -right-28 top-24 h-[28rem] w-[28rem] rounded-full bg-fuchsia-600/22 blur-[120px]" />
        <div className="orb-c absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-violet-700/25 blur-[130px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0b0618]/25 to-[#0b0618]/80" />
      </div>

      {/* Frosted glass sticky header */}
      <header className="sticky top-0 z-40 border-b border-purple-400/15 bg-[#0f0822]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            onClick={() => isHome && window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 text-white shadow-lg shadow-purple-700/40 transition duration-300 group-hover:scale-105 group-hover:rotate-6">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <span className="bg-gradient-to-r from-white via-purple-100 to-fuchsia-200 bg-clip-text text-transparent">
              Resume ATS
            </span>
          </Link>

          {/* Compact in-page jump links (single page, no separate route tabs) */}
          <nav
            aria-label="Page sections"
            className="hidden items-center gap-1 rounded-full border border-purple-300/15 bg-purple-950/50 p-1 sm:flex"
          >
            {SECTION_LINKS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-purple-200/80 transition hover:bg-purple-500/20 hover:text-white"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {user?.name && (
              <span className="hidden items-center gap-2 rounded-full border border-purple-300/15 bg-purple-900/35 px-3 py-1 text-xs font-medium text-purple-100 md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.9)]" />
                {user.name}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-300/20 bg-purple-950/50 px-3 py-1.5 text-sm font-medium text-purple-100 transition hover:border-purple-300/40 hover:bg-purple-800/45 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}
