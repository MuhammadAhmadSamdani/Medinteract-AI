# MedInteract AI — frontend MVP

Intelligent Prescription & Drug Interaction Analysis. A case workspace for uploading prescriptions, verifying medicines, and reviewing drug interactions in Patient View or Doctor View.

> **Demo build.** OCR, medicine extraction, interaction lookup and chat answers are produced by clearly labelled **mock services** using **fictional / sample data**. Nothing is clinically verified. With `npm run dev` no prescription data leaves the browser; with `npm run full` it goes only to the local backend on the same machine.

## Run

```bash
npm install
npm run full       # frontend + local demo backend together (recommended)
npm run dev        # frontend only, all services mocked in the browser
npm run server     # backend only, http://127.0.0.1:4000
npm run build      # production build in dist/
npm run preview    # serve the production build
```

`npm run full` starts two processes in one terminal (Ctrl+C stops both):

- **api**: `server/index.js`, a Node backend on `127.0.0.1:4000` that restarts when its code changes.
- **web**: Vite in `full` mode (`.env.full`). The frontend calls `/api/...`, which Vite forwards to the backend.

The backend runs the same demo services as the browser build: mock OCR (only `.txt` files are read), the sample medicine and interaction tables, and template chat answers. It is not a clinical system, and the UI keeps its demo labels. It listens on localhost only, stores nothing, never calls external services, and logs only the method, path, status and duration of each request, never prescription contents. Medicine or interaction edits made in the admin panel are stored in the browser, so the backend doesn't see them; it always uses the seed data. Change the backend port with `BACKEND_PORT`. If port 5173 is busy, Vite picks the next free port and prints it.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | health check |
| `POST /api/ocr` | multipart `files` → `{ text, sources }` |
| `POST /api/parse` | `{ text }` → `{ medicines }` |
| `POST /api/mapping` | `{ medicines }` → mapped medicines |
| `POST /api/interactions` | `{ medicines }` → `{ pairs, interactions, summary }` |
| `POST /api/rag` | `{ question, analysis, view }` → template answer |

## What works in the demo

- **Workspace:** prescription intake with file, scan and camera controls, a review board with the original prescription beside the findings, and a report-specific follow-up tab. Enter submits the current form and Shift+Enter starts a new line.
- **Uploads:** PDF, DOCX, TXT, JPG, PNG and WEBP, up to 10 MB and 5 files. TXT files are actually read; other files go through *mock OCR*, which substitutes a fictional sample text and says so in the UI. Four generated fictional sample prescriptions are offered on the home screen.
- **Camera and scanner:** live camera, capture/retake, front/rear switch, an alignment frame, crop, rotate and brightness/contrast. Denied permissions and missing cameras are handled.
- **Pipeline:** 8-step processing, then a **user verification step** (edit, add or remove medicines), then the interaction check.
- **Results:** medicine table (strength kept separate from prescribed dose; missing values show “Not identified”), brand-to-generic mapping, interaction summary, expandable interaction cards, a React Flow interaction graph (filters, zoom, fit, fullscreen, reset, legend, node/edge details) and a Recharts severity chart.
- **Patient View:** plain language, with an English/Urdu toggle.
- **Follow-up chat:** template answers (labelled as demo), with copy, regenerate, expand details, report download and suggested questions.
- **History:** grouped by date, with pin, rename, delete (with confirmation), search, clear all and PDF report export. It persists in LocalStorage, with files in IndexedDB.
- **Temporary Analysis:** kept in memory only and never written to storage.
- **Account:** demo login and registration, profile, settings (theme, default view, language, temporary default, data controls).
- **Admin panel (`/admin`):** dashboard, datasets (upload/preview/rename/delete), model registry (metadata only — files are never executed), simulated training, medicine and interaction databases (edits feed the mock analysis), statistics and settings.

## Architecture

```
server/index.js             local demo backend (npm run full)
src/
  config/branding.js        product name, tagline, disclaimer (change branding here)
  services/                 replaceable service layer (mock + real-endpoint branches)
    config.js               env flags & endpoints (see .env.example)
    ocrService.js           OCR
    prescriptionParser.js   medicine identification
    dosageExtractionService.js
    medicineMappingService.js  brand → generic
    interactionService.js   interaction lookup (database = source of evidence)
    ragService.js           explanation layer (explains retrieved records only)
    analysisService.js      pipeline orchestration
    adminServices.js        datasets, models, inference, training, history sync
    authService.js, reportService.js, storage.js, dataStore.js
  data/                     sample medicines, interactions, fictional prescriptions, translations
  features/                 conversation workflow hook
  context/                  theme/settings, auth, history, toasts, UI state
  components/               ui, sidebar, composer, camera, analysis, chat, admin, account
  layouts/, pages/          app + admin shells, workspace, auth, admin pages
```

To connect a backend, copy `.env.example` to `.env.local`, set `VITE_USE_MOCK_SERVICES=false` and fill in the endpoints. Each service already has a real `fetch` branch, so the UI doesn't need to change.

## Privacy notes

Browser storage is not encrypted and is not suitable for real medical records. Use fictional prescriptions only. Settings → Data controls clears all local data.
