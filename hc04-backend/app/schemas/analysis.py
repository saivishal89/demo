from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.utils.validators import validate_strength_format


SupportedLanguage = Literal["en", "hi", "te", "ml", "ta", "kn", "mr", "bn"]


class PatientContext(BaseModel):
    """Optional patient clinical context submitted with a safety check."""

    age: int | None = Field(default=None, ge=0, le=120)
    sex: str | None = None
    conditions: list[str] = Field(default_factory=list)
    allergies: list[str] = Field(default_factory=list)
    kidney_status: str | None = "unknown"
    liver_status: str | None = "unknown"
    pregnancy_status: str | None = None
    preferred_language: SupportedLanguage = "en"


class MedicationInput(BaseModel):
    """Single medication item entered by the user or caregiver."""

    name: str = Field(..., min_length=1, max_length=200)
    brand: str | None = Field(default=None, max_length=200)
    strength: str | None = Field(default=None, max_length=100)
    dose: str | None = Field(default=None, max_length=100)
    frequency: str | None = Field(default=None, max_length=100)
    route: str | None = Field(default=None, max_length=64)
    duration: str | None = Field(default=None, max_length=100)

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Medication name cannot be blank.")
        return cleaned

    @field_validator("strength")
    @classmethod
    def check_strength(cls, value: str | None) -> str | None:
        return validate_strength_format(value)


class AnalysisCheckRequest(BaseModel):
    """Request payload for POST /api/v1/analysis/check."""

    patient: PatientContext = Field(default_factory=PatientContext)
    medications: list[MedicationInput] = Field(..., min_length=1, max_length=30)


class AnalysisSummary(BaseModel):
    """High-level counters rendered on the Results Dashboard."""

    medications_submitted: int
    medications_matched: int
    interaction_alerts: int
    duplicate_alerts: int
    unmatched_medications: int


class AnalyzedMedication(BaseModel):
    """Normalized medication entry returned in the analysis response."""

    input_name: str
    medicine_id: str | None = None
    normalized_name: str | None = None
    generic_name: str | None = None
    match_status: Literal["matched", "unmatched"]
    confidence: float = Field(ge=0.0, le=1.0)
    active_ingredients: list[str] = Field(default_factory=list)
    strength: str | None = None
    dose: str | None = None
    frequency: str | None = None
    route: str | None = None
    localized_instruction: str | None = None


class AlertSource(BaseModel):
    """Reference provenance attached to an alert."""

    database: str
    reference_id: str


class SafetyAlertOut(BaseModel):
    """Structured interaction or precaution alert."""

    alert_id: str
    type: str
    severity: Literal["high", "moderate", "caution", "unknown"]
    severity_label: str
    color: Literal["red", "orange", "yellow", "gray"]
    action: str
    medications_involved: list[str]
    title: str
    description: str
    plain_explanation: str
    localized_explanation: str | None = None
    recommendation: str
    source: AlertSource


class DuplicateAlertOut(BaseModel):
    """Structured duplicate active-ingredient warning."""

    alert_id: str
    type: Literal["duplicate_ingredient"] = "duplicate_ingredient"
    severity: Literal["moderate", "high", "caution", "unknown"] = "moderate"
    severity_label: str
    color: Literal["red", "orange", "yellow", "gray"]
    action: str
    medications_involved: list[str]
    shared_ingredients: list[str]
    message: str
    plain_explanation: str
    localized_explanation: str | None = None
    recommendation: str


class UnmatchedMedicationOut(BaseModel):
    """Unmatched medication disclosure (never guessed)."""

    input_name: str
    match_status: Literal["unmatched"] = "unmatched"
    confidence: float = Field(ge=0.0, le=1.0)
    severity: Literal["unknown"] = "unknown"
    color: Literal["gray"] = "gray"
    message: str
    action: str


class AnalysisCheckResponse(BaseModel):
    """Response payload for POST /api/v1/analysis/check and GET /api/v1/analysis/{analysis_id}."""

    analysis_id: str
    created_at: datetime
    status: str
    summary: AnalysisSummary
    medications: list[AnalyzedMedication]
    alerts: list[SafetyAlertOut]
    duplicates: list[DuplicateAlertOut]
    unmatched: list[UnmatchedMedicationOut]
    context_notes: list[str] = Field(default_factory=list)
    no_interaction_notice: str | None = None
    coverage_notice: str
    disclaimer: str
