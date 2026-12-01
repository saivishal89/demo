import json
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.dependencies import db_session
from app.database.models import Analysis, AnalysisMedicine, Medicine, SafetyAlert
from app.schemas.analysis import (
    AnalysisCheckRequest,
    AnalysisCheckResponse,
    AnalysisSummary,
    AnalyzedMedication,
    PatientContext,
    UnmatchedMedicationOut,
)
from app.services.duplicate_detector import detect_duplicate_ingredients
from app.services.explanation_service import format_medication_instruction
from app.services.interaction_checker import check_interactions
from app.services.medicine_matcher import _load_catalog, match_medicine
from app.utils.validators import DomainError

router = APIRouter(prefix="/analysis", tags=["Safety Analysis"])

_DISCLAIMER = (
    "This report is decision support only. It does not replace professional medical advice. "
    "Do not change or stop your medicines without consulting your doctor or pharmacist."
)


def _build_context_notes(patient: PatientContext) -> list[str]:
    notes: list[str] = []
    if patient.age is None and not patient.conditions and not patient.allergies:
        notes.append(
            "Limited patient context provided (age, conditions, or allergies missing); "
            "analysis reflects general drug-reference checks."
        )
    if patient.kidney_status and patient.kidney_status.lower() in {"impaired", "ckd", "reduced"}:
        notes.append(
            "Reduced kidney status noted: several medicines require renal dose review with your clinician."
        )
    if patient.liver_status and patient.liver_status.lower() in {"impaired", "reduced"}:
        notes.append(
            "Reduced liver status noted: ask your doctor to verify hepatic dosing compatibility."
        )
    if patient.pregnancy_status and patient.pregnancy_status.lower() in {"pregnant", "yes", "breastfeeding"}:
        notes.append(
            "Pregnancy/lactation status noted: confirm medication compatibility with your obstetrician or doctor."
        )
    return notes


@router.post("/check", response_model=AnalysisCheckResponse)
def run_medication_safety_check(
    payload: AnalysisCheckRequest,
    db: Session = Depends(db_session),
) -> AnalysisCheckResponse:
    """Normalize medicines, detect duplicates, evaluate interactions, and persist report."""
    catalog = _load_catalog(db)
    if not catalog:
        raise DomainError(
            code="REFERENCE_UNAVAILABLE",
            message="Drug reference catalog is empty or unavailable.",
            details="Ensure reference data has been seeded into the database.",
            status_code=503,
        )

    matched_results = []
    analyzed_meds: list[AnalyzedMedication] = []
    unmatched_items: list[UnmatchedMedicationOut] = []

    for med_input in payload.medications:
        match_res = match_medicine(
            db=db,
            raw_name=med_input.name,
            brand=med_input.brand,
            catalog=catalog,
        )
        matched_results.append(match_res)

        analyzed_meds.append(
            AnalyzedMedication(
                input_name=med_input.name,
                medicine_id=match_res.medicine_id,
                normalized_name=match_res.normalized_name,
                generic_name=match_res.generic_name,
                match_status=match_res.match_status,  # type: ignore[arg-type]
                confidence=match_res.confidence,
                active_ingredients=list(match_res.active_ingredients),
                strength=med_input.strength,
                dose=med_input.dose,
                frequency=med_input.frequency,
                route=med_input.route,
                localized_instruction=format_medication_instruction(
                    dose=med_input.dose,
                    frequency=med_input.frequency,
                    route=med_input.route,
                    language=payload.patient.preferred_language,
                ),
            )
        )

        if match_res.match_status == "unmatched":
            unmatched_items.append(
                UnmatchedMedicationOut(
                    input_name=med_input.name,
                    confidence=match_res.confidence,
                    message="Medicine could not be confidently identified in the reference catalog.",
                    action="Please check the spelling or enter the generic name.",
                )
            )

    duplicates = detect_duplicate_ingredients(
        matched_results=matched_results,
        language=payload.patient.preferred_language,
    )
    alerts = check_interactions(
        db=db,
        matched_results=matched_results,
        patient=payload.patient,
    )

    matched_count = sum(1 for item in analyzed_meds if item.match_status == "matched")
    interaction_count = sum(1 for a in alerts if a.type == "drug_interaction")

    now = datetime.now(timezone.utc)
    analysis_id = f"AN-{now.strftime('%Y%m%d')}-{uuid4().hex[:6].upper()}"
    total_catalog = db.query(Medicine).count()

    no_interaction_notice: str | None = None
    if matched_count >= 2 and interaction_count == 0:
        no_interaction_notice = (
            "No known interaction found in the available database. "
            "This does not guarantee absence of risk; consult a pharmacist or doctor if unsure."
        )

    response = AnalysisCheckResponse(
        analysis_id=analysis_id,
        created_at=now,
        status="completed",
        summary=AnalysisSummary(
            medications_submitted=len(payload.medications),
            medications_matched=matched_count,
            interaction_alerts=interaction_count,
            duplicate_alerts=len(duplicates),
            unmatched_medications=len(unmatched_items),
        ),
        medications=analyzed_meds,
        alerts=alerts,
        duplicates=duplicates,
        unmatched=unmatched_items,
        context_notes=_build_context_notes(payload.patient),
        no_interaction_notice=no_interaction_notice,
        coverage_notice=(
            f"Checked against the HC-04 curated reference dataset ({total_catalog} medicines). "
            "Unlisted medicines cannot be verified automatically."
        ),
        disclaimer=_DISCLAIMER,
    )

    db_analysis = Analysis(
        id=analysis_id,
        created_at=now,
        status="completed",
        patient_context_json=payload.patient.model_dump_json(),
        result_json=response.model_dump_json(),
    )
    db.add(db_analysis)
    db.flush()

    for med in analyzed_meds:
        db.add(
            AnalysisMedicine(
                analysis_id=analysis_id,
                input_name=med.input_name,
                normalized_name=med.normalized_name,
                generic_name=med.generic_name,
                match_status=med.match_status,
                confidence=med.confidence,
                active_ingredients_json=json.dumps(med.active_ingredients),
            )
        )

    for alert in alerts:
        db.add(
            SafetyAlert(
                analysis_id=analysis_id,
                alert_id=alert.alert_id,
                alert_type=alert.type,
                severity=alert.severity,
                medications_involved_json=json.dumps(alert.medications_involved),
                title=alert.title,
                description=alert.description,
                recommendation=alert.recommendation,
                source_json=alert.source.model_dump_json(),
            )
        )

    for dup in duplicates:
        db.add(
            SafetyAlert(
                analysis_id=analysis_id,
                alert_id=dup.alert_id,
                alert_type=dup.type,
                severity=dup.severity,
                medications_involved_json=json.dumps(dup.medications_involved),
                title="Possible duplicate active ingredient",
                description=dup.message,
                recommendation=dup.recommendation,
                source_json=json.dumps({"database": "Ingredient Cross-Check", "reference_id": dup.alert_id}),
            )
        )

    db.commit()
    return response


@router.get("", response_model=list[AnalysisCheckResponse])
def list_recent_analyses(
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(db_session),
) -> list[AnalysisCheckResponse]:
    """List recent medication safety analyses for the frontend dashboard."""
    rows = db.query(Analysis).order_by(Analysis.created_at.desc()).limit(limit).all()
    return [AnalysisCheckResponse.model_validate_json(row.result_json) for row in rows]


@router.get("/{analysis_id}", response_model=AnalysisCheckResponse)
def get_analysis_by_id(
    analysis_id: str,
    db: Session = Depends(db_session),
) -> AnalysisCheckResponse:
    """Retrieve a previously computed medication safety analysis by ID."""
    row = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if row is None:
        raise DomainError(
            code="ANALYSIS_NOT_FOUND",
            message=f"Analysis '{analysis_id}' was not found.",
            details="Please verify the analysis ID or run a new medication safety check.",
            status_code=404,
        )
    return AnalysisCheckResponse.model_validate_json(row.result_json)
