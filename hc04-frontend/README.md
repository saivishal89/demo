# HC-04 MedGuard AI — Frontend

Next.js (App Router + TypeScript + Tailwind CSS) frontend for **MedGuard AI (HC-04)**, built strictly against [BACKEND_GUIDE.md](../hc04-backend/docs/BACKEND_GUIDE.md).

## Quick Start

```powershell
cd hc04-frontend
copy .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

Make sure the FastAPI backend is running on `http://localhost:8000`:

```powershell
cd ..\hc04-backend
uvicorn app.main:app --reload --port 8000
```

## Environment Variables

- `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1`
- `NEXT_PUBLIC_ENABLE_DEMO_MODE=false` (set to `true` only if you want static fallback data when the backend is unreachable)

## Pages & Features

- `/` — **Dashboard & Landing**: Live API connection indicator, summary KPIs, recent analysis history, and quick actions (`Start Medication Check`, `Upload Prescription`, `View Latest Report`).
- `/check` — **New Analysis Wizard**:
  - Optional Patient Context (age, sex, kidney/liver/pregnancy status, conditions, allergies, English or Telugu explanations)
  - Live Medicine Autocomplete (`GET /api/v1/medicines/search`) with strength/brand/route selection + manual entry + one-click sample demo list
  - Optional Prescription Upload (`POST /api/v1/medicines/extract`) with graceful `501 OCR_NOT_CONFIGURED` handling
  - Animated 5-step safety check progress screen (`POST /api/v1/analysis/check`)
- `/results/[analysisId]` — **Safety Results Dashboard**: Tabbed view for Interaction Alerts, Duplicate Medicines, Unmatched Medicines, and All Medicines with severity badges (`red`/`orange`/`yellow`/`gray`, never `green`), plain & Telugu explanations, reference citations, and PDF download.
- `/reports/[analysisId]` — **Printable & Downloadable Safety Report**: Complete structured clinical summary with `Print Report` and `Download PDF` (`GET /api/v1/reports/{analysis_id}/pdf`).

## Verification Commands

```powershell
npm run typecheck
npm run lint
npm run build
```
