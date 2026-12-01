from datetime import datetime, timezone

from fpdf import FPDF

from app.schemas.analysis import AnalysisCheckResponse, PatientContext
from app.schemas.report import SafetyReportResponse
from app.services.explanation_service import (
    get_localized_disclaimer,
    get_localized_next_step_note,
)


def build_safety_report(
    analysis: AnalysisCheckResponse,
    patient: PatientContext,
) -> SafetyReportResponse:
    """Construct a structured patient-friendly safety report from an analysis."""
    next_steps: list[str] = []
    if analysis.summary.interaction_alerts > 0:
        next_steps.append(
            f"Review the {analysis.summary.interaction_alerts} potential interaction alert(s) "
            "with your doctor or pharmacist before making any changes."
        )
    if analysis.summary.duplicate_alerts > 0:
        next_steps.append(
            f"Verify the {analysis.summary.duplicate_alerts} possible duplicate active-ingredient "
            "notice(s) to avoid unintended overlapping doses."
        )
    if analysis.summary.unmatched_medications > 0:
        next_steps.append(
            f"Double-check spelling or generic names for the "
            f"{analysis.summary.unmatched_medications} unverified medicine(s)."
        )
    if not next_steps:
        next_steps.append(
            "Share your complete medication list at your next medical or pharmacy visit."
        )
    next_steps.append(
        "Do not stop or change prescribed medicines without guidance from a qualified clinician."
    )

    return SafetyReportResponse(
        report_id=f"REP-{analysis.analysis_id}",
        analysis_id=analysis.analysis_id,
        generated_at=datetime.now(timezone.utc),
        status=analysis.status,
        patient=patient,
        summary=analysis.summary,
        medications=analysis.medications,
        alerts=analysis.alerts,
        duplicates=analysis.duplicates,
        unmatched=analysis.unmatched,
        context_notes=analysis.context_notes,
        next_steps=next_steps,
        localized_next_steps=get_localized_next_step_note(patient.preferred_language),
        localized_disclaimer=get_localized_disclaimer(patient.preferred_language),
        no_interaction_notice=analysis.no_interaction_notice,
        coverage_notice=analysis.coverage_notice,
        disclaimer=analysis.disclaimer,
    )


def _safe_ascii(text: str) -> str:
    return text.encode("latin-1", "replace").decode("latin-1")


def _write_block(pdf: FPDF, line_height: float, text: str) -> None:
    """Write a wrapped paragraph at full effective page width and reset cursor to left margin."""
    pdf.set_x(pdf.l_margin)
    pdf.multi_cell(
        pdf.epw,
        line_height,
        _safe_ascii(text),
        new_x="LMARGIN",
        new_y="NEXT",
    )


def render_report_pdf(report: SafetyReportResponse) -> bytes:
    """Render a clean, printable medication safety report PDF using fpdf2."""
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    pdf.set_font("Helvetica", "B", 16)
    _write_block(pdf, 10, "MedGuard AI - Medication Safety Report")

    pdf.set_font("Helvetica", "", 10)
    _write_block(
        pdf,
        6,
        f"Report ID: {report.report_id} | Analysis ID: {report.analysis_id} | "
        f"Generated: {report.generated_at.strftime('%Y-%m-%d %H:%M UTC')}",
    )
    pdf.ln(4)

    pdf.set_font("Helvetica", "B", 12)
    _write_block(pdf, 8, "Summary")
    pdf.set_font("Helvetica", "", 10)
    _write_block(
        pdf,
        6,
        f"Medicines Submitted: {report.summary.medications_submitted} | "
        f"Matched: {report.summary.medications_matched} | "
        f"Interaction Alerts: {report.summary.interaction_alerts} | "
        f"Duplicate Alerts: {report.summary.duplicate_alerts} | "
        f"Unmatched: {report.summary.unmatched_medications}",
    )
    pdf.ln(3)

    pdf.set_font("Helvetica", "B", 12)
    _write_block(pdf, 8, "Submitted Medications")
    pdf.set_font("Helvetica", "", 10)
    for med in report.medications:
        ingredients = ", ".join(med.active_ingredients) or "unverified"
        _write_block(
            pdf,
            6,
            f"- {med.input_name} [{med.match_status.upper()}] "
            f"(Generic: {med.generic_name or 'N/A'}; Ingredients: {ingredients})",
        )
    pdf.ln(3)

    if report.alerts:
        pdf.set_font("Helvetica", "B", 12)
        _write_block(pdf, 8, "Potential Safety Alerts")
        for alert in report.alerts:
            pdf.set_font("Helvetica", "B", 10)
            _write_block(pdf, 6, f"[{alert.severity_label.upper()}] {alert.title}")
            pdf.set_font("Helvetica", "", 10)
            _write_block(pdf, 5, alert.plain_explanation)
            _write_block(
                pdf,
                5,
                f"Source: {alert.source.database} ({alert.source.reference_id})",
            )
            pdf.ln(2)

    if report.duplicates:
        pdf.set_font("Helvetica", "B", 12)
        _write_block(pdf, 8, "Possible Duplicate Ingredients")
        pdf.set_font("Helvetica", "", 10)
        for dup in report.duplicates:
            _write_block(
                pdf,
                6,
                f"- {', '.join(dup.medications_involved)} share: "
                f"{', '.join(dup.shared_ingredients)}. {dup.recommendation}",
            )
        pdf.ln(2)

    if report.unmatched:
        pdf.set_font("Helvetica", "B", 12)
        _write_block(pdf, 8, "Unverified Medicines")
        pdf.set_font("Helvetica", "", 10)
        for item in report.unmatched:
            _write_block(pdf, 6, f"- {item.input_name}: {item.message}")
        pdf.ln(2)

    pdf.set_font("Helvetica", "B", 12)
    _write_block(pdf, 8, "Recommended Next Steps")
    pdf.set_font("Helvetica", "", 10)
    for step in report.next_steps:
        _write_block(pdf, 6, f"- {step}")
    pdf.ln(3)

    pdf.set_font("Helvetica", "I", 9)
    _write_block(pdf, 5, f"Coverage: {report.coverage_notice}")
    _write_block(pdf, 5, f"Disclaimer: {report.disclaimer}")

    return bytes(pdf.output())
