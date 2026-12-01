$ErrorActionPreference = "Continue"

$RootDir = $PSScriptRoot
$BackendDir = Join-Path $RootDir "hc04-backend"
$FrontendDir = Join-Path $RootDir "hc04-frontend"

Write-Host "=== MedGuard AI - Full-Stack Launcher ===" -ForegroundColor Cyan

# 1. Ensure environment files exist
$BackendEnv = Join-Path $BackendDir ".env"
$BackendEnvExample = Join-Path $BackendDir ".env.example"
if (-not (Test-Path $BackendEnv) -and (Test-Path $BackendEnvExample)) {
    Copy-Item $BackendEnvExample $BackendEnv
    Write-Host "[Backend] Created .env from .env.example" -ForegroundColor Green
}

$FrontendEnv = Join-Path $FrontendDir ".env.local"
$FrontendEnvExample = Join-Path $FrontendDir ".env.example"
if (-not (Test-Path $FrontendEnv) -and (Test-Path $FrontendEnvExample)) {
    Copy-Item $FrontendEnvExample $FrontendEnv
    Write-Host "[Frontend] Created .env.local from .env.example" -ForegroundColor Green
}

# 2. Ensure backend venv and dependencies
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"
if (-not (Test-Path $VenvPython)) {
    Write-Host "[Backend] Creating Python virtual environment and installing dependencies..." -ForegroundColor Yellow
    Push-Location $BackendDir
    try {
        python -m venv .venv
        & $VenvPython -m pip install -r requirements.txt
    } finally {
        Pop-Location
    }
} else {
    $CheckOutput = & $VenvPython -c "import rapidocr_onnxruntime, pypdf" 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[Backend] Installing missing Python dependencies (OCR/PDF)..." -ForegroundColor Yellow
        Push-Location $BackendDir
        try {
            & $VenvPython -m pip install -r requirements.txt
        } finally {
            Pop-Location
        }
    }
}

# 3. Ensure frontend dependencies
$NodeModules = Join-Path $FrontendDir "node_modules"
if (-not (Test-Path $NodeModules)) {
    Write-Host "[Frontend] Installing npm dependencies..." -ForegroundColor Yellow
    Push-Location $FrontendDir
    try {
        npm install
    } finally {
        Pop-Location
    }
}

# 4. Launch backend if not already listening on 8000
$BackendProcess = $null
$AlreadyRunning = $false
try {
    $Existing = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/health" -TimeoutSec 2 -ErrorAction Stop
    if ($Existing.status -eq "ok") {
        $AlreadyRunning = $true
        Write-Host "[Backend] Already running on http://localhost:8000" -ForegroundColor Green
    }
} catch {
    $AlreadyRunning = $false
}

if (-not $AlreadyRunning) {
    Write-Host "[Backend] Starting FastAPI on http://localhost:8000 ..." -ForegroundColor Cyan
    $BackendProcess = Start-Process `
        -FilePath $VenvPython `
        -ArgumentList "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000" `
        -WorkingDirectory $BackendDir `
        -NoNewWindow `
        -PassThru
}

try {
    if (-not $AlreadyRunning) {
        $Ready = $false
        for ($i = 0; $i -lt 30; $i++) {
            if ($BackendProcess -and $BackendProcess.HasExited) {
                Write-Host "[Backend] Failed to start (exit code $($BackendProcess.ExitCode))." -ForegroundColor Red
                break
            }
            Start-Sleep -Milliseconds 500
            try {
                $Resp = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/health" -TimeoutSec 2 -ErrorAction Stop
                if ($Resp.status -eq "ok") {
                    $Ready = $true
                    break
                }
            } catch {
                # Waiting for uvicorn startup
            }
        }

        if ($Ready) {
            Write-Host "[Backend] Ready! Swagger UI: http://localhost:8000/docs" -ForegroundColor Green
        } else {
            Write-Host "[Backend] Not responding yet on http://localhost:8000/api/v1/health." -ForegroundColor Yellow
        }
    }

    # 5. Launch frontend in foreground (Ctrl+C stops both cleanly)
    Write-Host "[Frontend] Starting Next.js on http://localhost:3000 ..." -ForegroundColor Cyan
    Push-Location $FrontendDir
    try {
        npm run dev
    } finally {
        Pop-Location
    }
} finally {
    if ($BackendProcess -and -not $BackendProcess.HasExited) {
        Write-Host "`n[Launcher] Stopping FastAPI backend (PID $($BackendProcess.Id))..." -ForegroundColor Yellow
        Stop-Process -Id $BackendProcess.Id -Force -ErrorAction SilentlyContinue
    }
}
