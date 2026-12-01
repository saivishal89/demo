# HC-04 MedGuard AI Backend Design Specification

**Date:** 2026-12-01
**Project:** `hc04-backend` (MedGuard AI — Medication Safety Assistant)
**Scope:** Complete FastAPI REST backend with deterministic medication normalization, drug-drug interaction checking, duplicate active-ingredient detection, severity classification, grounded plain-language explanations, and JSON/PDF safety report generation.

## 1. Architecture & Principles
- **Deterministic Safety Core:** Drug matching, active ingredient resolution, pairwise interaction lookup, duplicate ingredient detection, and severity classification are 100% deterministic and backed by the seeded reference dataset. LLMs must never invent interactions or alter severity levels.
- **No Guessing on Unknown Medicines:** Inputs below the fuzzy-matching confidence threshold (`0.78`) are explicitly returned as `match_status: "unmatched"` with guidance to verify spelling or generic name.
- **Non-Alarmist Clinical Framing:** Never instruct patients to stop taking medication. Use `"green"` nowhere in severity metadata; use `"red"`, `"orange"`, `"yellow"`, and `"gray"` with clear `"Review with a doctor or pharmacist"` guidance and mandatory disclaimer.
- **Frontend-Ready Contract:** Exposes exact endpoints under `/api/v1` with CORS enabled, Swagger/OpenAPI docs, and consistent error envelope:
  ```json
  {
    "error": {
      "code": "ERROR_CODE",
      "message": "Human-readable message",
      "details": "Actionable context"
    }
  }
  ```

## 2. Directory Structure (`hc04-backend/`)
```text
hc04-backend/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── api/
│   │   ├── dependencies.py
│   │   └── routes/
│   │       ├── health.py
│   │       ├── medicines.py
│   │       ├── analysis.py
│   │       └── reports.py
│   ├── schemas/
│   │   ├── error.py
│   │   ├── medicine.py
│   │   ├── analysis.py
│   │   └── report.py
│   ├── services/
│   │   ├── medicine_matcher.py
│   │   ├── interaction_checker.py
│   │   ├── duplicate_detector.py
│   │   ├── risk_engine.py
│   │   ├── explanation_service.py
│   │   ├── ocr_service.py
│   │   └── report_generator.py
│   ├── database/
│   │   ├── database.py
│   │   ├── models.py
│   │   └── seed.py
│   ├── data/
│   │   ├── medicines.csv
│   │   ├── interactions.csv
│   │   └── drug_reference.csv
│   └── utils/
│       ├── normalizer.py
│       └── validators.py
├── tests/
│   ├── conftest.py
│   ├── test_medicine_matching.py
│   ├── test_interactions.py
│   ├── test_duplicates.py
│   └── test_api.py
├── requirements.txt
├── .env.example
└── README.md
```

## 3. Database Schema (SQLAlchemy — SQLite default, PostgreSQL compatible)
1. `medicines`: `id` (PK, e.g. `MED-001`), `generic_name`, `brand_names` (JSON/pipe-delimited), `strengths`, `dosage_forms`
2. `ingredients`: `id` (PK, e.g. `ING-001`), `name` (canonical lowercase), `display_name`
3. `medicine_ingredients`: `medicine_id` (FK), `ingredient_id` (FK) — composite PK
4. `interactions`: `id` (PK, e.g. `INT-001`), `ingredient_a` (FK), `ingredient_b` (FK), `severity` (`high`/`moderate`/`caution`), `description`, `recommendation`, `source`
5. `analyses`: `id` (PK, e.g. `AN-20261201-001`), `created_at`, `status`, `patient_context_json`, `result_json`
6. `analysis_medicines`: `id` (PK), `analysis_id` (FK), `input_name`, `normalized_name`, `generic_name`, `match_status`, `confidence`, `active_ingredients_json`
7. `safety_alerts`: `id` (PK), `analysis_id` (FK), `alert_id`, `alert_type`, `severity`, `medications_involved_json`, `title`, `description`, `recommendation`, `source_json`

## 4. API Endpoints
- `GET /api/v1/health` — Returns service health, database connectivity, and dataset coverage counts.
- `GET /api/v1/medicines/search?q=<query>&limit=20` — Fuzzy + prefix search across generic and brand names, returning `results` and `total`.
- `POST /api/v1/analysis/check` — Validates patient & medication list, normalizes medicines, detects duplicate active ingredients, evaluates unique pairwise interactions, classifies risk, persists analysis, and returns the structured analysis JSON.
- `GET /api/v1/analysis/{analysis_id}` — Retrieves a persisted analysis by ID (`404` with `ANALYSIS_NOT_FOUND` if missing).
- `GET /api/v1/reports/{analysis_id}` — Returns full patient-friendly report JSON (`summary`, `patient`, `medications`, `alerts`, `duplicates`, `unmatched`, `coverage_notice`, `disclaimer`).
- `GET /api/v1/reports/{analysis_id}/pdf` — Streams a downloadable formatted PDF safety report (`application/pdf`) using `fpdf2`.
- `POST /api/v1/medicines/extract` — Phase 2 prescription upload validation (size <= 5MB, allowed image/PDF types) with pluggable OCR hook (returns structured extraction when configured, or clean `501` / feature-disabled notice with `OCR_NOT_CONFIGURED` or mock-ready response when disabled).

## 5. Curated Reference Dataset Coverage
- 24 common medicines across diabetes, hypertension/cardiology, antiplatelets/anticoagulants, analgesics/NSAIDs, and gastroprotection/antibiotics, including widely used Indian brand names (e.g., *Glycomet*, *Amaryl*, *Atorva*, *Amlong*, *Telma*, *Ecosprin*, *Clopilet*, *Warf*, *Dolo 650*, *Crocin*, *Calpol*, *Combiflam*, *Brufen*, *Pan-D*, *Azithral*).
- Verified pairwise reference interactions (High/Moderate/Caution) plus explicit dataset coverage disclosure in reports.
