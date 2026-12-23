# resume-ats-web

React + Vite frontend for the candidate-focused Resume ATS app (separate repo from `resume-ats-api`).

## Tech Stack
- React 19 + Vite (JavaScript)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router v7
- `lucide-react` icons

## Folder Map
- `src/api.js` — fetch helper using `VITE_API_BASE_URL` (sends cookies & Bearer token)
- `src/context/AuthContext.jsx` — auth state (`user`, `login`, `register`, `logout`)
- `src/components/` — `Layout.jsx`, `ProtectedRoute.jsx`, `ScoreBadge.jsx`
- `src/pages/` — `Login.jsx`, `Register.jsx`, `Dashboard.jsx` (unified single-page workspace for stats, scans, resumes, jobs, and history), `ScanReport.jsx`
- `src/App.jsx` — route definitions

## Conventions
- Keep components simple and focused; no Redux/state library needed.
- Always handle loading and error states cleanly from `{ error }` API responses.

## Security
- Never read, write, search, or modify `.env`, `.env.*` (except `.env.example`, `.env.sample`, `.env.template`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `credentials.json`, `.aws/credentials`, `.npmrc`, `.netrc`, or SSH private keys.
- Never run `printenv`, `env`, `export -p`, or shell commands that print environment variables or secret file contents.
- Use `.env.example` when you need environment variable names.
- Never place server-side secrets in `VITE_*` variables (Vite bundles them into public client JS).

## Workspace & Cross-Repo Context
- Part of the multi-repo **Resume ATS** project in parent folder `..` (single source of truth: [`../AGENTS.md`](../AGENTS.md), workspace file: [`../resume-ats.code-workspace`](../resume-ats.code-workspace)).
- **Before changing API calls, auth token/cookie handling, upload/download behavior, or expected scan/model fields**, check `../AGENTS.md` (Repository Registry & Cross-Repo Change Matrix) and `../resume-ats-api/AGENTS.md` to keep frontend and backend contracts in sync.
- Local dev: `http://localhost:5173` (`npm run dev`), expects `resume-ats-api` at `VITE_API_BASE_URL` (default `http://localhost:5000/api`).
- Env var names (from `.env.example`): `VITE_API_BASE_URL`.
