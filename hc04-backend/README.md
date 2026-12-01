# HC-04 MedGuard AI — Backend

Modular FastAPI backend for **MedGuard AI (HC-04)**: deterministic medicine normalization, drug-drug interaction checking, duplicate active-ingredient detection, risk classification, grounded plain-language explanations, and JSON/PDF safety report generation.

## Quick Start

```powershell
cd hc04-backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Interactive Swagger docs: `http://localhost:8000/docs`

## Run Tests

```powershell
pytest -v
```

## API Endpoints (`/api/v1`)

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Service status, DB health, and reference dataset coverage |
| `GET` | `/api/v1/medicines/search?q=para` | Search generics, brand names, and active ingredients |
| `POST` | `/api/v1/analysis/check` | Run safety analysis (matching, duplicates, interactions, risk classification) |
| `GET` | `/api/v1/analysis` | List recent analyses for the dashboard |
| `GET` | `/api/v1/analysis/{analysis_id}` | Retrieve a persisted analysis |
| `GET` | `/api/v1/reports/{analysis_id}` | Retrieve complete structured safety report (JSON) |
| `GET` | `/api/v1/reports/{analysis_id}/pdf` | Download printable PDF medication safety report |
| `POST` | `/api/v1/medicines/extract` | Phase 2 prescription image/PDF upload validation & OCR hook |

## Frontend Teammate Integration

Set in frontend `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

All errors return:

```json
{
  "error": {
    "code": "ANALYSIS_NOT_FOUND",
    "message": "Human-readable message",
    "details": "Helpful context"
  }
}
```

## Demo Scenario (Sample Curated Dataset)

Try submitting these 5 medicines in `POST /api/v1/analysis/check`:
1. `Warf` (Warfarin) + `Ecosprin` (Aspirin) -> **High risk** interaction (`INT-001`)
2. `Dolo 650` + `Combiflam` -> **Moderate risk** duplicate active ingredient (`paracetamol`)
3. `UnknownMysteryDrug` -> **Unmatched** (`match_status: "unmatched"`, never guessed)
