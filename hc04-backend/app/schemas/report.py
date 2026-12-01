from datetime import datetime

from pydantic import BaseModel

from app.schemas.analysis import (
    AnalysisSummary,
    AnalyzedMedication,
    DuplicateAlertOut,
    PatientContext,
    SafetyAlertOut,
    UnmatchedMedicationOut,
)


class SafetyReportResponse(BaseModel):
    """Complete structured safety report returned by GET /api/v1/reports/{analysis_id}."""

    report_id: str
    analysis_id: str
    generated_at: datetime
    status: str
    patient: PatientContext
    summary: AnalysisSummary
    medications: list[AnalyzedMedication]
    alerts: list[SafetyAlertOut]
    duplicates: list[DuplicateAlertOut]
    unmatched: list[UnmatchedMedicationOut]
    context_notes: list[str]
    next_steps: list[str]
    localized_next_steps: list[str] = []
    localized_disclaimer: str | None = None
    no_interaction_notice: str | None = None
    coverage_notice: str
    disclaimer: str
