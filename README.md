# ResumeLens AI — Resume Parser UI

React + TypeScript + Vite frontend for the [resume_parser](https://github.com/Puneet-devworks/resume_parser) FastAPI backend.

## Features

- **Backend Health Indicator & URL Switcher**: Live status check against `GET /health`, with an in-app Backend URL switcher saved to `localStorage`.
- **Screen & Rank Candidates**:
  - Paste or load a sample Job Description and optionally preview its extracted `JobD` schema (`POST /api/v1/jobs/parse`).
  - Drag-and-drop multiple `.pdf` and `.docx` resumes and evaluate them in batch (`POST /api/v1/evaluate`).
  - View Top K and Lowest K spotlights, failed-file warnings, ranked leaderboard, detailed candidate inspector, and export a JSON report.
- **Single Resume Extractor**: Upload a `.pdf`/`.docx` or paste raw text to inspect extracted `Resume` JSON (`POST /api/v1/resumes/parse` & `POST /api/v1/resumes/parse-text`).

## Quick Start

1. **Start the FastAPI backend** (`resume_parser` on port `8000`):
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

2. **Install UI dependencies and configure `.env`**:
   ```bash
   npm install
   cp .env.example .env
   ```
   Ensure `VITE_API_BASE_URL` points to your running backend (default `http://localhost:8000`).

3. **Run the UI dev server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Typecheck (`tsc -b`) and build production bundle to `dist/`
- `npm test` — Run Vitest unit & component tests

## Deployment

- **Vercel / Netlify / Cloudflare Pages**: Build command `npm run build`, output directory `dist`, environment variable `VITE_API_BASE_URL=https://your-backend-url`. Includes `vercel.json` SPA rewrite.
- **Render Static Site**: Blueprint included in `render.yaml`.
- **Docker**:
  ```bash
  docker build --build-arg VITE_API_BASE_URL=https://your-backend-url -t resume-parser-ui .
  docker run -p 8080:80 resume-parser-ui
  ```
