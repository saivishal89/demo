from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import analysis, health, medicines, reports
from app.config import settings
from app.database.database import Base, SessionLocal, engine
from app.database.seed import seed_database
from app.schemas.error import ErrorDetail, ErrorResponse
from app.utils.validators import DomainError


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Create database tables and seed reference data on application startup."""
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        counts = seed_database(db)
        print(
            f"[MedGuard AI] Reference catalog loaded: "
            f"{counts['medicines']} meds, {counts['ingredients']} ingredients, "
            f"{counts['interactions']} rules"
        )
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "HC-04 MedGuard AI REST API for deterministic medicine normalization, "
        "drug-drug interaction checks, duplicate active-ingredient detection, "
        "risk classification, and medication safety report generation."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(DomainError)
async def domain_error_handler(_: Request, exc: DomainError) -> JSONResponse:
    payload = ErrorResponse(
        error=ErrorDetail(code=exc.code, message=exc.message, details=exc.details)
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    issues = [
        f"{'.'.join(str(part) for part in err.get('loc', []))}: {err.get('msg', 'Invalid value')}"
        for err in exc.errors()
    ]
    payload = ErrorResponse(
        error=ErrorDetail(
            code="INVALID_REQUEST",
            message="Missing or invalid input fields.",
            details="; ".join(issues),
        )
    )
    return JSONResponse(status_code=422, content=payload.model_dump())


@app.exception_handler(Exception)
async def unhandled_error_handler(_: Request, exc: Exception) -> JSONResponse:
    payload = ErrorResponse(
        error=ErrorDetail(
            code="ANALYSIS_FAILED",
            message="An unexpected error occurred while processing the request.",
            details=str(exc) if settings.environment == "development" else "",
        )
    )
    return JSONResponse(status_code=500, content=payload.model_dump())


app.include_router(health.router, prefix=settings.api_v1_prefix)
app.include_router(medicines.router, prefix=settings.api_v1_prefix)
app.include_router(analysis.router, prefix=settings.api_v1_prefix)
app.include_router(reports.router, prefix=settings.api_v1_prefix)


@app.get("/", tags=["Health"])
def root() -> dict[str, str]:
    """Friendly root endpoint pointing to Swagger docs and API health check."""
    return {
        "service": settings.app_name,
        "docs": "/docs",
        "health": f"{settings.api_v1_prefix}/health",
    }
