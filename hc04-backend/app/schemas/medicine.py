from pydantic import BaseModel, Field


class MedicineSearchItem(BaseModel):
    """Single medicine item returned by the autocomplete search endpoint."""

    medicine_id: str
    generic_name: str
    brand_names: list[str]
    strengths: list[str]
    dosage_forms: list[str]
    active_ingredients: list[str]


class MedicineSearchResponse(BaseModel):
    """Response payload for GET /api/v1/medicines/search."""

    results: list[MedicineSearchItem]
    total: int


class ExtractedMedicationCandidate(BaseModel):
    """Candidate medicine parsed from an uploaded prescription image (Phase 2)."""

    raw_text: str
    suggested_name: str
    strength: str | None = None
    frequency: str | None = None
    confidence: float = Field(ge=0.0, le=1.0)
    requires_user_confirmation: bool = True


class PrescriptionExtractResponse(BaseModel):
    """Response payload for POST /api/v1/medicines/extract."""

    status: str
    extracted_medications: list[ExtractedMedicationCandidate]
    message: str
    requires_verification: bool = True
