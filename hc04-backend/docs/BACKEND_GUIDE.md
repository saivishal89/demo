# HC-04 MedGuard AI — Complete Backend Architecture & Developer Guide

This document explains every layer of `hc04-backend`, how the drug reference datasets work, how the safety pipeline processes medications step by step, and how the frontend integrates with every endpoint.

---

## 1. Core Design Philosophy

1. **Deterministic Clinical Rules First:** Medicine identification, active ingredient mapping, duplicate detection, drug-drug interaction lookups, and severity levels (`high`, `moderate`, `caution`, `unknown`) are 100% deterministic and backed by structured reference CSV/database tables. AI/LLM hooks never invent interactions or alter severity.
2. **Never Guess Unknown Medicines:** Inputs below the matching confidence threshold (`0.78`) are explicitly returned as `match_status: "unmatched"` with guidance to verify spelling or generic name.
3. **Safe Clinical Framing:** The backend never uses `"green"` as a severity color and never instructs a patient to stop taking a medication on their own. Every alert directs the user to review with a doctor or pharmacist.
4. **Strict Frontend Contract:** All routes live under `/api/v1` and every error uses the standard envelope:
   ```json
   {
     "error": {
       "code": "ERROR_CODE",
       "message": "Human-readable message",
       "details": "Actionable context"
     }
   }
   ```

---

## 2. End-to-End Request Flow

```mermaid
flowchart TD
    FE["Frontend (React / Next.js)"] -->|"POST /api/v1/analysis/check"| API["FastAPI Validation & Routes"]
    API -->|"1. Normalize & Match"| MM["medicine_matcher.py + normalizer.py"]
    MM -->|"Exact + RapidFuzz >= 0.78"| MATCHED["Matched Medicines + Active Ingredients"]
    MM -->|"< 0.78"| UNMATCHED["Unmatched List (Never Guessed)"]
    MATCHED -->|"2. Ingredient Overlap"| DUP["duplicate_detector.py"]
    MATCHED -->|"3. Unique Pairs (i < j) + Allergies"| INT["interaction_checker.py"]
    DUP --> RISK["risk_engine.py (Severity -> Color & Action)"]
    INT --> RISK
    RISK --> EXP["explanation_service.py (Plain English / Telugu / Optional LLM)"]
    EXP --> DB[("SQLite / PostgreSQL (analyses, analysis_medicines, safety_alerts)")]
    DB --> RESP["JSON Response / JSON & PDF Reports"]
```

---

## 3. Folder Structure & Module Responsibilities

| Path | Responsibility |
| --- | --- |
| `app/main.py` | Creates FastAPI app, configures CORS, seeds database on startup (`lifespan`), and registers global exception handlers (`DomainError`, `RequestValidationError`, `Exception`). |
| `app/config.py` | `Settings` via `pydantic-settings` (`DATABASE_URL`, `ALLOWED_ORIGINS`, `MATCH_CONFIDENCE_THRESHOLD`, `MAX_MEDICATIONS_PER_CHECK`, `MAX_UPLOAD_FILE_BYTES`, optional LLM/OCR flags). |
| `app/data/drug_reference.csv` | Canonical active ingredients (`ING-001`–`ING-024`) with drug class and safety notes. |
| `app/data/medicines.csv` | Reference medicines (`MED-001`–`MED-026`) mapping generic names, pipe-delimited `brand_names`, `strengths`, `dosage_forms`, and `active_ingredients`. |
| `app/data/interactions.csv` | Curated pairwise interaction rules (`INT-001`–`INT-018`) keyed by canonical ingredient names, with `severity`, `description`, `recommendation`, and `source`. |
| `app/database/database.py` | SQLAlchemy engine (`sqlite` with `check_same_thread=False`, or `postgresql`), `SessionLocal`, `Base`, and `get_db`. |
| `app/database/models.py` | 7 ORM tables: `medicines`, `ingredients`, `medicine_ingredients`, `interactions`, `analyses`, `analysis_medicines`, `safety_alerts`. |
| `app/database/seed.py` | Idempotent startup loader (`seed_database`) that reads the 3 CSV files with `pandas` and populates reference tables when empty. |
| `app/utils/normalizer.py` | Strips dosage units (`500 mg`, `25 mcg`), dosage forms (`tablet`, `capsule`, `dsr`, `sr`, `plus`), punctuation, and spacing. |
| `app/utils/validators.py` | `DomainError`, strength format regex (`500 mg`, `400 mg + 325 mg`, `500 mg / 125 mg`), and upload MIME/size validation. |
| `app/schemas/*.py` | Pydantic v2 request/response contracts (`error.py`, `medicine.py`, `analysis.py`, `report.py`). |
| `app/services/medicine_matcher.py` | `search_medicines` (autocomplete) and `match_medicine` (exact -> compact -> `RapidFuzz`). |
| `app/services/duplicate_detector.py` | `detect_duplicate_ingredients` across matched medicines. |
| `app/services/interaction_checker.py` | `check_interactions` across unique medicine pairs plus voluntary allergy cross-checks. |
| `app/services/risk_engine.py` | `classify_risk` mapping severity to UI label, color (`red`, `orange`, `yellow`, `gray`), and action. |
| `app/services/explanation_service.py` | Grounded plain-language explanations in English (`en`) and Telugu (`te`) with optional LLM hook. |
| `app/services/ocr_service.py` | Phase 2 upload validation & OCR hook (`501 OCR_NOT_CONFIGURED` when disabled). |
| `app/services/report_generator.py` | `build_safety_report` (JSON) and `render_report_pdf` (`fpdf2` PDF bytes). |
| `app/api/routes/*.py` | HTTP routers for `health`, `medicines`, `analysis`, and `reports`. |
| `tests/*.py` | Isolated SQLite `pytest` suite covering matching, interactions, duplicates, API validation, errors, and PDF output. |

---

## 4. Reference Data & Database Schema

### How the 3 CSV Files Connect

1. **`drug_reference.csv`** defines canonical ingredients:
   - `ingredient_id,name,display_name,drug_class,notes`
   - Example: `ING-001,paracetamol,Paracetamol (Acetaminophen),Analgesic / Antipyretic,...`
2. **`medicines.csv`** defines searchable drugs and combination products (multiple values separated by `|`):
   - `medicine_id,generic_name,brand_names,strengths,dosage_forms,active_ingredients`
   - Example: `MED-002,Ibuprofen + Paracetamol,Combiflam|Ibugesic Plus|Flexon,400 mg + 325 mg,tablet,ibuprofen|paracetamol`
3. **`interactions.csv`** defines ingredient-to-ingredient rules (direction-independent):
   - `interaction_id,ingredient_a,ingredient_b,severity,description,recommendation,source`
   - Example: `INT-001,warfarin,aspirin,high,Concurrent anticoagulant...,Prompt professional review...,Curated Clinical Reference (HC-04)`

> **Note:** To expand the database with hackathon-provided data, replace or append rows in these 3 CSV files and delete the local `hc04_medguard.db` file so `seed_database()` re-seeds cleanly on next startup.

### Database Tables (`app/database/models.py`)

- **Reference Tables:** `medicines`, `ingredients`, `medicine_ingredients` (many-to-many join), `interactions` (`ingredient_a` & `ingredient_b` FKs to `ingredients.id`).
- **Runtime Persistence Tables:** `analyses` (stores `patient_context_json` and full `result_json`), `analysis_medicines` (per-medicine match metadata), `safety_alerts` (alerts & duplicate flags).

---

## 5. How Each Safety Engine Works

### A. Normalization & Fuzzy Matching (`medicine_matcher.py`)
1. Cleans input via `normalize_medicine_text()` (e.g., `"PARACETAMOL 500MG tablet"` -> `"paracetamol"`).
2. Checks both `name` and optional `brand` against every medicine's `generic_name` and `brand_names`:
   - **Exact match** (raw lowercase, dosage-stripped normalized text, or alphanumeric compact match like `"Dolo650"` == `"Dolo 650"`): returns immediately with `confidence = 1.0`.
   - **Fuzzy match** (only when normalized input has `>= 3` characters): computes `max(fuzz.ratio, fuzz.token_sort_ratio) / 100.0`. Typos like `"Metformn 500mg"` match `"Metformin"` above `0.78`.
   - **Below threshold (`< 0.78`)**: returns `match_status = "unmatched"` with `active_ingredients = ()` so unknown drugs never trigger false interactions.

### B. Duplicate Active Ingredient Detection (`duplicate_detector.py`)
- Maps each canonical active ingredient from matched medicines to the list of submitted medicine names containing it.
- Any ingredient appearing in **2 or more** submitted items emits a `duplicate_ingredient` alert (`severity: "moderate"`, `color: "orange"`).
- Example: Submitting `Dolo 650` (`paracetamol`) and `Combiflam` (`ibuprofen` + `paracetamol`) flags `shared_ingredients: ["paracetamol"]`.

### C. Pairwise Interaction & Allergy Checking (`interaction_checker.py`)
1. Loads all `Interaction` rules into a symmetric `(sorted(ing_a, ing_b))` dictionary.
2. Iterates over unique unordered medicine pairs `(pos_a < pos_b)` among matched medicines.
3. Checks every pair of active ingredients `(ing_a, ing_b)` where `ing_a != ing_b` (same-ingredient overlap is handled by duplicate detection).
4. Deduplicates by `(idx_a, idx_b, rule.id)` so multi-ingredient combo pills never emit duplicate alerts for the same pair.
5. **Allergy Cross-Check:** If `patient.allergies` includes `"penicillin"` (or a specific ingredient name), matched medicines containing `amoxicillin` or `clavulanic_acid` generate a `high`-severity `allergy_precaution` alert.
6. Sorts alerts by severity (`high` -> `moderate` -> `caution` -> `unknown`).

### D. Risk Classification (`risk_engine.py`)
Deterministic lookup table (LLM cannot override):

| Severity | Label | UI Color | Action |
| --- | --- | --- | --- |
| `high` | `High risk` | `red` | `Prompt professional review` |
| `moderate` | `Moderate risk` | `orange` | `Review with doctor or pharmacist` |
| `caution` | `Caution` | `yellow` | `Review precautions and monitoring` |
| `unknown` | `Unable to verify` | `gray` | `Verify medicine details with pharmacist or doctor` |

### E. Grounded Explanations (`explanation_service.py`)
- Converts verified rule metadata into patient-friendly English (`plain_explanation`) and optional Telugu (`localized_explanation` when `patient.preferred_language == "te"`).
- Includes an optional LLM configuration hook (`LLM_PROVIDER`, `LLM_API_KEY`) while always falling back cleanly to deterministic grounded templates.

---

## 6. Complete API Contract Reference

Base URL: `http://localhost:8000/api/v1`

### 1. `GET /api/v1/health`
Checks service health, DB connectivity, and reference catalog counts.
```json
{
  "status": "ok",
  "service": "HC-04 MedGuard AI Backend",
  "version": "1.0.0",
  "environment": "development",
  "reference_coverage": {
    "medicines": 26,
    "ingredients": 24,
    "interactions": 18
  }
}
```

### 2. `GET /api/v1/medicines/search?q=para&limit=20`
Autocomplete search across generic names, brand names, and active ingredients.
```json
{
  "results": [
    {
      "medicine_id": "MED-001",
      "generic_name": "Paracetamol",
      "brand_names": ["Dolo 650", "Crocin", "Calpol", "P-500"],
      "strengths": ["500 mg", "650 mg"],
      "dosage_forms": ["tablet", "syrup"],
      "active_ingredients": ["paracetamol"]
    }
  ],
  "total": 1
}
```

### 3. `POST /api/v1/analysis/check`
Main safety analysis endpoint.

**Request:**
```json
{
  "patient": {
    "age": 60,
    "sex": "male",
    "conditions": ["diabetes", "hypertension"],
    "allergies": ["penicillin"],
    "kidney_status": "unknown",
    "liver_status": "unknown",
    "pregnancy_status": null,
    "preferred_language": "en"
  },
  "medications": [
    { "name": "Warf", "strength": "5 mg", "dose": "1 tablet", "frequency": "once daily", "route": "oral" },
    { "name": "Ecosprin", "strength": "75 mg", "dose": "1 tablet", "frequency": "once daily", "route": "oral" },
    { "name": "Dolo 650", "strength": "650 mg", "dose": "1 tablet", "frequency": "as needed", "route": "oral" },
    { "name": "Combiflam", "dose": "1 tablet", "frequency": "twice daily", "route": "oral" },
    { "name": "UnknownMysteryDrug" }
  ]
}
```

**Response Highlights:**
- `analysis_id`: e.g. `"AN-20261201-A1B2C3"`
- `summary`: `{ medications_submitted, medications_matched, interaction_alerts, duplicate_alerts, unmatched_medications }`
- `medications`: per-item normalization, `match_status`, `confidence`, and `active_ingredients`
- `alerts`: interaction and allergy alerts with `severity`, `color`, `plain_explanation`, `recommendation`, and `source`
- `duplicates`: overlapping active ingredients across medications
- `unmatched`: unverified entries with guidance
- `no_interaction_notice`: shown when `>= 2` matched medicines have `0` interactions (*"No known interaction found in the available database..."*)
- `coverage_notice` & `disclaimer`

### 4. `GET /api/v1/analysis` and `GET /api/v1/analysis/{analysis_id}`
- `GET /api/v1/analysis?limit=10`: returns recent persisted analyses for the dashboard history list.
- `GET /api/v1/analysis/{analysis_id}`: retrieves a specific saved analysis (`404 ANALYSIS_NOT_FOUND` if missing).

### 5. `GET /api/v1/reports/{analysis_id}` and `GET /api/v1/reports/{analysis_id}/pdf`
- `GET /api/v1/reports/{analysis_id}`: returns `SafetyReportResponse` JSON including `report_id`, `patient`, `summary`, `alerts`, `duplicates`, `unmatched`, and actionable `next_steps`.
- `GET /api/v1/reports/{analysis_id}/pdf`: streams a downloadable `application/pdf` report (`medguard-report-{analysis_id}.pdf`).

### 6. `POST /api/v1/medicines/extract` (Phase 2)
Accepts `multipart/form-data` with field `file`. Validates MIME type (`PNG`, `JPEG`, `WEBP`, `PDF`) and size (`<= 5 MB`). Returns `415 UNSUPPORTED_FILE`, `413 FILE_TOO_LARGE`, or `501 OCR_NOT_CONFIGURED` when `OCR_ENABLED=false`.

### Error Codes Summary
| HTTP | Code | When |
| --- | --- | --- |
| `422` | `INVALID_REQUEST` | Invalid payload, empty medication list, or invalid strength format |
| `404` | `ANALYSIS_NOT_FOUND` | Unknown `analysis_id` |
| `415` | `UNSUPPORTED_FILE` | Disallowed upload MIME type |
| `413` | `FILE_TOO_LARGE` | Upload exceeds 5 MB |
| `501` | `OCR_NOT_CONFIGURED` | `/medicines/extract` called while `OCR_ENABLED=false` |
| `503` | `REFERENCE_UNAVAILABLE` | Database or reference catalog unavailable |
| `500` | `ANALYSIS_FAILED` | Unexpected internal error |

---

## 7. Local Setup, Testing & Frontend Handoff

```powershell
cd hc04-backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
pytest -v
uvicorn app.main:app --reload --port 8000
```

- **Swagger / OpenAPI Docs:** `http://localhost:8000/docs`
- **Frontend Env Var:** `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1`
- **Switching to PostgreSQL:** Update `DATABASE_URL` in `.env` (e.g. `postgresql+psycopg://user:password@localhost:5432/hc04`) and install the PostgreSQL driver.
