# Resume ATS Web (`resume-ats-web`)

Simple React + Vite + Tailwind frontend for Resume ATS. Connects to the separate `resume-ats-api` backend.

## 1. Install Dependencies
```bash
npm install
```

## 2. Configure API URL in `.env`
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## 3. Run Locally
```bash
npm run dev
```
Opens at `http://localhost:5173` (make sure `resume-ats-api` is running at `http://localhost:5000`).

## 4. Build for Production
```bash
npm run build
```
