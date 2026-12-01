@echo off
setlocal
cd /d "%~dp0"

if not exist "hc04-backend\.env" if exist "hc04-backend\.env.example" copy "hc04-backend\.env.example" "hc04-backend\.env" >nul
if not exist "hc04-frontend\.env.local" if exist "hc04-frontend\.env.example" copy "hc04-frontend\.env.example" "hc04-frontend\.env.local" >nul

echo Launching MedGuard AI Backend (http://localhost:8000)...
start "MedGuard AI Backend" cmd /k "cd /d ""%~dp0hc04-backend"" && .venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo Launching MedGuard AI Frontend (http://localhost:3000)...
start "MedGuard AI Frontend" cmd /k "cd /d ""%~dp0hc04-frontend"" && (if not exist node_modules call npm.cmd install) && npm.cmd run dev"

echo Both windows launched! Open http://localhost:3000 once Frontend shows Ready.
