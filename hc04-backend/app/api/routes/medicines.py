from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy.orm import Session

from app.api.dependencies import db_session
from app.schemas.medicine import MedicineSearchResponse, PrescriptionExtractResponse
from app.services.medicine_matcher import search_medicines
from app.services.ocr_service import extract_medicines_from_upload

router = APIRouter(prefix="/medicines", tags=["Medicines"])


@router.get("/search", response_model=MedicineSearchResponse)
def search_medicine_catalog(
    q: str = Query(..., min_length=1, max_length=120, description="Medicine generic or brand name"),
    limit: int = Query(default=20, ge=1, le=50),
    db: Session = Depends(db_session),
) -> MedicineSearchResponse:
    """Search reference medicines by generic name, brand alias, or active ingredient."""
    results = search_medicines(db=db, query=q, limit=limit)
    return MedicineSearchResponse(results=results, total=len(results))


@router.post("/extract", response_model=PrescriptionExtractResponse)
async def extract_prescription_medicines(
    file: UploadFile = File(...),
    db: Session = Depends(db_session),
) -> PrescriptionExtractResponse:
    """Phase 2 endpoint: validate prescription upload and extract candidate medicines."""
    return await extract_medicines_from_upload(file, db=db)
