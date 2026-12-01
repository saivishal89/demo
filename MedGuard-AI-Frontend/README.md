# MedGuard AI — Frontend

Frontend for **MedGuard AI**, an intelligent medication safety assistant.
Built with Next.js 14 (App Router), React 18, TypeScript (strict), Tailwind CSS, Lucide icons and React Hook Form.

> **Demo mode is on by default.** Every result is synthetic and labelled
> `DEMO DATA — NOT REAL MEDICAL ANALYSIS`. This project contains no medical or
> interaction logic. It is not safe to use for real medication decisions.

## Requirements

- Node.js 18.18 or newer (Node 20 LTS recommended)
- npm 9 or newer

## Setup and run

```bash
# 1. Install dependencies
npm install

# 2. (Optional) create your local env file. Defaults already use demo mode.
cp .env.example .env.local

# 3. Start the development server
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Other checks:

```bash
npm run lint        # ESLint (next/core-web-vitals + next/typescript)
npm run typecheck   # tsc --noEmit
```

## Pages

| Route          | Purpose                                                              |
| -------------- | -------------------------------------------------------------------- |
| `/`            | Landing page: hero, features, how it works, safety notice, CTA       |
| `/patient`     | Patient information form with validation                             |
| `/medications` | Add, edit and remove medications; search-style input; empty state    |
| `/upload`      | Drag-and-drop prescription upload with preview and validation        |
| `/analysis`    | Loading screen with progress animation and error/retry state         |
| `/results`     | Dashboard: summary cards, tabs for interactions, duplicates, unmatched |
| `/report`      | Detailed, print-friendly report with disclaimer                      |

Flow: Patient → Medications → Prescription (optional) → Analysis → Results → Report.
Form state is kept in React context and mirrored to `sessionStorage`, so a page refresh keeps your data.
The uploaded file itself is kept in memory only.

## Project structure

```
app/                 Routes (App Router). (flow)/ holds the stepper-based pages
components/
  ui/                Button, Card, Badge, Field, Tabs, EmptyState
  layout/            Navbar, Footer, Stepper, Logo, DemoBanner
  landing/           Hero and landing sections
  medications/       MedicineSearchInput (accessible combobox)
  upload/            Dropzone, FilePreview
  results/           SummaryCards, AlertCard, MedicationTable, SeverityBadge
lib/
  types.ts           API contract (request and response types)
  api.ts             The ONLY place that talks to the backend
  mock.ts            Synthetic demo result generator (no medical logic)
  store.tsx          Shared state (context + sessionStorage)
  config.ts          Env flags and the demo label
```

## Connecting the FastAPI backend (for the backend teammate)

1. Set these in `.env.local`, then restart `npm run dev`:
   ```
   NEXT_PUBLIC_USE_MOCK=false
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```
2. Implement the endpoints below (a **proposed** contract; change it freely, then update `lib/api.ts` and `lib/types.ts`):

   - `POST /api/v1/analyze`, `multipart/form-data`
     - field `payload`: JSON string `{ "patient": PatientInfo, "medications": Medication[] }`
     - field `prescription`: optional file (PDF, PNG or JPG, up to 10 MB)
     - returns `AnalysisResult` JSON (see `lib/types.ts`)
   - `GET /api/v1/medicines/search?q=<text>` returns `{ "results": string[] }` (used for autocomplete)

3. Enable CORS on FastAPI for `http://localhost:3000`.
4. Set `isDemo: false` in real responses. The demo banners disappear when `NEXT_PUBLIC_USE_MOCK=false`, and the result/report demo notice shows only when `isDemo` is `true`.

The mock in `lib/mock.ts` assigns statuses and alerts by list position with placeholder text only. Do not reuse it as logic.

## Notes

- Fonts use a system font stack (no external font downloads), so the app works offline.
- In demo mode, nothing is sent to any server. Data lives in `sessionStorage` and clears when the tab closes.
- Medicine names in the autocomplete (`lib/medicine-names.ts`) are plain names with no medical information.
- Print the report with the **Print or save as PDF** button on `/report`.
