from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.dependencies import db_session
from app.config import settings
from app.database.models import Ingredient, Interaction, Medicine
from app.utils.validators import DomainError

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check(db: Session = Depends(db_session)) -> dict:
    """Return service health, database readiness, and reference catalog counts."""
    try:
        db.execute(text("SELECT 1"))
        medicines_count = db.query(Medicine).count()
        ingredients_count = db.query(Ingredient).count()
        interactions_count = db.query(Interaction).count()
    except Exception as exc:
        raise DomainError(
            code="REFERENCE_UNAVAILABLE",
            message="Drug reference database is currently unavailable.",
            details=str(exc),
            status_code=503,
        ) from exc

    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "reference_coverage": {
            "medicines": medicines_count,
            "ingredients": ingredients_count,
            "interactions": interactions_count,
        },
    }
