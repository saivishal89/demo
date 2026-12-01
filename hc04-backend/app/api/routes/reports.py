from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.dependencies import db_session
from app.database.models import Analysis
from app.schemas.analysis import AnalysisCheckResponse, PatientContext
from app.schemas.report import SafetyReportResponse
from app.services.report_generator import build_safety_report, render_report_pdf
from app.utils.validators import DomainError

router = APIRouter(prefix="/reports", tags=["Reports"])


def _load_report(analysis_id: str, db: Session) -> SafetyReportResponse:
    row = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if row is None:
        raise DomainError(
            code="ANALYSIS_NOT_FOUND",
            message=f"No report found for analysis '{analysis_id}'.",
            details="Run POST /api/v1/analysis/check first or verify the analysis ID.",
            status_code=404,
        )
    analysis = AnalysisCheckResponse.model_validate_json(row.result_json)
    patient = PatientContext.model_validate_json(row.patient_context_json)
    return build_safety_report(analysis=analysis, patient=patient)


@router.get("/{analysis_id}", response_model=SafetyReportResponse)
def get_safety_report(
    analysis_id: str,
    db: Session = Depends(db_session),
) -> SafetyReportResponse:
    """Retrieve the complete structured medication safety report as JSON."""
    return _load_report(analysis_id, db)


@router.get("/{analysis_id}/pdf")
def download_safety_report_pdf(
    analysis_id: str,
    db: Session = Depends(db_session),
) -> Response:
    """Generate and stream a downloadable PDF medication safety report."""
    report = _load_report(analysis_id, db)
    pdf_bytes = render_report_pdf(report)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="medguard-report-{analysis_id}.pdf"'
        },
    )
