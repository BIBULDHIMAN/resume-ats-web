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
- `src/pages/` — `Login.jsx`, `Register.jsx`, `Dashboard.jsx`, `Resumes.jsx`, `Jobs.jsx`, `ScanReport.jsx`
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
- Multi-root workspace: `/Users/bibul/My Files/WorkSpace/resume-ats.code-workspace`
- Sibling backend repo: `../resume-ats-api` (read `../resume-ats-api/AGENTS.md` for full backend conventions)
- Local dev ports: frontend `http://localhost:5173` (`npm run dev`), backend `http://localhost:5000/api` (`npm run dev`), health check `GET http://localhost:5000/api/health`
- Env var names (from `.env.example`): `VITE_API_BASE_URL` (default `http://localhost:5000/api`)

### Backend Contract (`resume-ats-api`)
- **Stack**: Node.js (ESM), Express, PostgreSQL + Prisma, JWT auth (`bcryptjs` + `jsonwebtoken`), Azure Blob Storage (`@azure/storage-blob`), PDF/DOCX parsing (`pdf-parse`, `mammoth`), Google Gemini (`@google/genai`).
- **Auth**: `POST /api/auth/register` and `POST /api/auth/login` return `{ user, token }` and set an `httpOnly` cookie named `token` (`sameSite: "lax"`). This frontend sends both `credentials: "include"` and `Authorization: Bearer <token>` (stored in `localStorage` under `resume_ats_token`).
- **Routes**:
  - Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
  - Resumes: `POST /api/resumes` (multipart `file` max 5 MB, optional `title`), `GET /api/resumes`, `GET /api/resumes/:id`, `GET /api/resumes/:id/download`, `DELETE /api/resumes/:id`
  - Jobs: `POST /api/jobs` (`title`, optional `company`, `descriptionText` min 30 chars), `GET /api/jobs`, `GET /api/jobs/:id`, `PATCH /api/jobs/:id`, `DELETE /api/jobs/:id`
  - Scans: `POST /api/scans` (`{ resumeId, jobDescriptionId }`), `GET /api/scans`, `GET /api/scans/:id`, `DELETE /api/scans/:id`
- **Errors**: JSON `{ error: "..." }` with `4xx/5xx` status.
- **Prisma models** (`../resume-ats-api/prisma/schema.prisma`):
  - `User` (`id`, `name`, `email`, `passwordHash`, `createdAt`)
  - `Resume` (`id`, `userId`, `title`, `fileName`, `mimeType`, `sizeBytes`, `blobKey`, `extractedText`, `createdAt`)
  - `JobDescription` (`id`, `userId`, `title`, `company?`, `descriptionText`, `createdAt`)
  - `Scan` (`id`, `userId`, `resumeId`, `jobDescriptionId`, `overallScore`, `categoryScores`, `matchedSkills`, `missingSkills`, `formattingIssues`, `suggestions`, `summary`, `createdAt`)
- When changing API shapes or routes, update both repos together and keep frontend/backend contracts in sync.
