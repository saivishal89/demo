# HC-04 MedGuard AI — Full-Stack Workspace

Medication Safety Assistant combining a deterministic **FastAPI** safety engine (`hc04-backend/`) and a **Next.js** clinical UI (`hc04-frontend/`).

## Structure

- `hc04-backend/` — FastAPI REST API, SQLAlchemy + SQLite/PostgreSQL, curated CSV drug reference datasets, RapidFuzz matching, duplicate/interaction/risk engines, PDF report generator, and Pytest suite.
- `hc04-frontend/` — Next.js (App Router, TypeScript, Tailwind CSS) frontend connected to `http://localhost:8000/api/v1`.
- `start.ps1` — One-command Windows launcher for both backend and frontend.
- `docker-compose.yml` — Containerized setup for both services.

---

## Option 1: One-Command Windows Start (Recommended)

From the repository root:

```powershell
.\start.ps1
```

This automatically:
1. Creates `.env` / `.env.local` if missing
2. Sets up `.venv` / `node_modules` if needed
3. Starts FastAPI (`http://localhost:8000`, Swagger UI at `http://localhost:8000/docs`)
4. Waits for `/api/v1/health`, then starts Next.js (`http://localhost:3000`)
5. Stops both cleanly when you press `Ctrl + C`

---

## Option 2: Docker Compose

```powershell
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend Swagger Docs: `http://localhost:8000/docs`

---

## Option 3: Two Terminals Manually

**Terminal 1 (Backend):**
```powershell
cd hc04-backend
.venv\Scripts\Activate.ps1
pytest -v
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 (Frontend):**
```powershell
cd hc04-frontend
copy .env.example .env.local
npm install
npm run dev
```
