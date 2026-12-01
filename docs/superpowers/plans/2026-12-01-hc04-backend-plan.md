# HC-04 MedGuard AI Backend Implementation Plan

> **For agentic workers:** Implementing sequentially with modular separation, deterministic safety rules, and comprehensive pytest coverage.

**Goal:** Build the complete, runnable `hc04-backend` FastAPI application matching the HC-04 frontend–backend contract.

**Architecture:** Modular FastAPI backend backed by SQLAlchemy (SQLite default, PostgreSQL-compatible), seeded automatically from curated CSV drug reference datasets (`medicines.csv`, `interactions.csv`, `drug_reference.csv`). Safety evaluation runs a deterministic pipeline: validation -> normalization & RapidFuzz matching -> duplicate ingredient detection -> pairwise interaction checking -> risk classification -> grounded plain-language explanation -> JSON/PDF report generation.

**Tech Stack:** Python 3.12, FastAPI, Pydantic v2, pydantic-settings, SQLAlchemy 2.x, RapidFuzz, Pandas, fpdf2, Pytest, Uvicorn.

**Spec:** [2026-12-01-hc04-backend-design.md](file:///c:/Users/HP/Downloads/Zaraki-Ai-Stack/zenith_1st_round/docs/superpowers/specs/2026-12-01-hc04-backend-design.md)

## Global Constraints
- Deterministic rules decide medicine matches, interactions, duplicates, and severity; LLMs never invent clinical data.
- Never return `"green"` as a severity color; never tell users to stop taking medication.
- Unknown medicines below confidence threshold (`0.78`) must be returned as `match_status: "unmatched"`.
- Error responses use `{"error": {"code", "message", "details"}}`.
- API routes live under `/api/v1`.

---

### Task 1: Project Configuration & Curated Reference CSVs
- Create `hc04-backend/requirements.txt`, `.env.example`, `app/config.py`
- Create `app/data/medicines.csv`, `app/data/interactions.csv`, `app/data/drug_reference.csv`

### Task 2: Database Layer & Automatic Seeding
- Create `app/database/database.py` (engine, `SessionLocal`, `Base`, `get_db`)
- Create `app/database/models.py` (`Medicine`, `Ingredient`, `MedicineIngredient`, `Interaction`, `Analysis`, `AnalysisMedicine`, `SafetyAlert`)
- Create `app/database/seed.py` (idempotent CSV loader on startup)

### Task 3: Pydantic Schemas & Normalization Utilities
- Create `app/utils/normalizer.py` and `app/utils/validators.py`
- Create `app/schemas/error.py`, `medicine.py`, `analysis.py`, `report.py`

### Task 4: Core Safety Services
- `app/services/medicine_matcher.py`: Exact + RapidFuzz matching across generics and brands
- `app/services/duplicate_detector.py`: Active ingredient overlap detection across submitted medicines
- `app/services/interaction_checker.py`: Unique pairwise active-ingredient interaction lookup
- `app/services/risk_engine.py`: Deterministic severity -> UI label/color/action mapping
- `app/services/explanation_service.py`: Grounded plain-language + optional Telugu (`te`) / LLM hook with deterministic fallback
- `app/services/ocr_service.py`: Phase 2 file validation & pluggable extraction stub
- `app/services/report_generator.py`: Structured JSON report + `fpdf2` PDF bytes builder

### Task 5: FastAPI Routes & Main Application
- `app/api/dependencies.py`, `routes/health.py`, `routes/medicines.py`, `routes/analysis.py`, `routes/reports.py`, `app/main.py`

### Task 6: Pytest Suite & Documentation
- `tests/conftest.py`, `test_medicine_matching.py`, `test_interactions.py`, `test_duplicates.py`, `test_api.py`
- `hc04-backend/README.md` with setup, endpoints, and frontend teammate integration guide
