import base64
import io
import json
import re
from functools import lru_cache

import httpx
from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.config import settings
from app.schemas.medicine import ExtractedMedicationCandidate, PrescriptionExtractResponse
from app.services.medicine_matcher import _load_catalog, match_medicine
from app.utils.validators import DomainError, validate_upload_file

_LEADING_BULLET_RE = re.compile(r"^\s*(?:\d+[.)]\s*|[-*•]\s*)")
_CLINICAL_PREFIX_RE = re.compile(
    r"^\s*(?:tab\.?|tablet|cap\.?|capsule|syr\.?|syrup|inj\.?|rx)\s+",
    flags=re.IGNORECASE,
)
_STRENGTH_EXTRACT_RE = re.compile(
    r"\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)(?:\s*[+/]\s*\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%))?\b",
    flags=re.IGNORECASE,
)
_SEPARATOR_CLEAN_RE = re.compile(r"[—–\-:|]+")
_NON_MED_LINE_RE = re.compile(
    r"^\s*(?:patient(?:\s+id)?|age|sex|gender|date|diagnosis|doctor|hospital|registration|"
    r"sample\s+document|prescribed\s+medication|rx\b|address|phone|email|note)\b",
    flags=re.IGNORECASE,
)
_FREQ_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\b(?:once\s+daily|od|1-0-0|0-0-1)\b", re.I), "once daily"),
    (re.compile(r"\b(?:twice\s+daily|bd|bid|1-0-1)\b", re.I), "twice daily"),
    (re.compile(r"\b(?:three\s+times\s+daily|tds|tid|1-1-1)\b", re.I), "three times daily"),
    (re.compile(r"\b(?:at\s+bedtime|hs|night)\b", re.I), "at bedtime"),
    (re.compile(r"\b(?:as\s+needed|sos|prn)\b", re.I), "as needed"),
]


@lru_cache(maxsize=1)
def _get_rapidocr_engine():
    from rapidocr_onnxruntime import RapidOCR  # type: ignore import-not-found

    return RapidOCR()


def _merge_ocr_boxes_into_lines(ocr_result: list) -> list[str]:
    """Group OCR text boxes sharing roughly the same horizontal baseline into lines."""
    items: list[tuple[float, float, float, str]] = []
    for entry in ocr_result:
        box, text, _score = entry
        if not text or not str(text).strip():
            continue
        ys = [pt[1] for pt in box]
        xs = [pt[0] for pt in box]
        y_center = (min(ys) + max(ys)) / 2.0
        height = max(10.0, max(ys) - min(ys))
        items.append((y_center, min(xs), height, str(text).strip()))

    items.sort(key=lambda item: (item[0], item[1]))
    lines: list[list[tuple[float, float, float, str]]] = []

    for item in items:
        if not lines:
            lines.append([item])
            continue
        prev_y = sum(x[0] for x in lines[-1]) / len(lines[-1])
        tol = max(12.0, lines[-1][0][2] * 0.6)
        if abs(item[0] - prev_y) <= tol:
            lines[-1].append(item)
        else:
            lines.append([item])

    merged: list[str] = []
    for row in lines:
        row.sort(key=lambda x: x[1])
        merged.append(" ".join(x[3] for x in row))
    return merged


def _extract_lines_with_rapidocr(image_bytes: bytes) -> list[str]:
    import numpy as np
    from PIL import Image

    engine = _get_rapidocr_engine()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    result, _ = engine(np.array(image))
    if not result:
        return []
    return _merge_ocr_boxes_into_lines(result)


def _extract_lines_with_pypdf(pdf_bytes: bytes) -> list[str]:
    from pypdf import PdfReader  # type: ignore import-not-found

    reader = PdfReader(io.BytesIO(pdf_bytes))
    lines: list[str] = []
    for page in reader.pages:
        text = page.extract_text() or ""
        lines.extend(line.strip() for line in text.splitlines() if line.strip())
    return lines


async def _extract_with_gemini_vision(
    file_bytes: bytes,
    content_type: str,
) -> list[dict[str, str | None]]:
    """Optional Gemini Vision extractor when LLM_API_KEY is configured."""
    b64 = base64.b64encode(file_bytes).decode("ascii")
    prompt = (
        "Extract only medication entries from this prescription as a JSON array of objects "
        'with keys: "raw_text", "suggested_name", "strength", "frequency". '
        "Ignore patient/doctor/hospital metadata. Return JSON only."
    )
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.llm_model}:generateContent?key={settings.llm_api_key}"
    )
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": content_type, "data": b64}},
                ]
            }
        ]
    }
    async with httpx.AsyncClient(timeout=25.0) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
        data = resp.json()

    text = data["candidates"][0]["content"]["parts"][0]["text"]
    cleaned = text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    parsed = json.loads(cleaned)
    return parsed if isinstance(parsed, list) else []


def parse_medication_candidates(
    lines: list[str],
    db: Session,
) -> list[ExtractedMedicationCandidate]:
    """Parse raw OCR/PDF lines into structured medication candidates for user review."""
    catalog = _load_catalog(db)
    candidates: list[ExtractedMedicationCandidate] = []
    seen_names: set[str] = set()

    for raw_line in lines:
        line = raw_line.strip()
        if not line or len(line) < 3:
            continue
        if _NON_MED_LINE_RE.match(line):
            continue

        has_bullet = bool(_LEADING_BULLET_RE.match(line))
        has_clinical_prefix = bool(_CLINICAL_PREFIX_RE.match(line))
        strength_match = _STRENGTH_EXTRACT_RE.search(line)
        strength = (
            re.sub(r"\s+", " ", strength_match.group(0)).strip()
            if strength_match
            else None
        )

        frequency: str | None = None
        working = _LEADING_BULLET_RE.sub("", line)
        working = _CLINICAL_PREFIX_RE.sub("", working)
        for freq_re, freq_label in _FREQ_PATTERNS:
            if freq_re.search(working):
                frequency = freq_label
                working = freq_re.sub(" ", working)
                break

        if strength_match:
            working = _STRENGTH_EXTRACT_RE.sub(" ", working)

        working = _SEPARATOR_CLEAN_RE.sub(" ", working)
        working = re.sub(r"\b(?:tablets?|capsules?|syrup|oral)\b", " ", working, flags=re.I)
        working = re.sub(r"\s+", " ", working).strip()

        if not working or len(working) < 2:
            continue

        match_res = match_medicine(db=db, raw_name=working, catalog=catalog)
        is_matched = match_res.match_status == "matched"

        # Accept line if matched against reference DB, or clearly structured as a prescription item
        if not (is_matched or strength or has_bullet or has_clinical_prefix):
            continue

        suggested_name = match_res.generic_name if is_matched and match_res.generic_name else working
        dedup_key = suggested_name.lower()
        if dedup_key in seen_names:
            continue
        seen_names.add(dedup_key)

        confidence = match_res.confidence if is_matched else (0.72 if strength else 0.6)
        candidates.append(
            ExtractedMedicationCandidate(
                raw_text=line,
                suggested_name=suggested_name,
                strength=strength,
                frequency=frequency,
                confidence=round(float(confidence), 3),
                requires_user_confirmation=True,
            )
        )

    return candidates


async def extract_medicines_from_upload(
    file: UploadFile,
    db: Session,
) -> PrescriptionExtractResponse:
    """Validate prescription upload and extract candidate medicines for confirmation."""
    contents = await file.read()
    validate_upload_file(file.content_type, len(contents))

    if not settings.ocr_enabled:
        raise DomainError(
            code="OCR_NOT_CONFIGURED",
            message="Prescription OCR extraction is not enabled in this environment.",
            details="Please add medicines via search/manual entry, or configure OCR_ENABLED=true.",
            status_code=501,
        )

    content_type = (file.content_type or "").lower()

    # 1. Optional Gemini Vision path when LLM_API_KEY is configured
    if settings.llm_provider == "gemini" and settings.llm_api_key:
        try:
            items = await _extract_with_gemini_vision(contents, content_type)
            candidates = [
                ExtractedMedicationCandidate(
                    raw_text=str(item.get("raw_text") or item.get("suggested_name") or ""),
                    suggested_name=str(item.get("suggested_name") or "").strip(),
                    strength=item.get("strength"),
                    frequency=item.get("frequency"),
                    confidence=0.85,
                    requires_user_confirmation=True,
                )
                for item in items
                if item.get("suggested_name")
            ]
            return PrescriptionExtractResponse(
                status="extracted",
                extracted_medications=candidates,
                message=(
                    f"Extracted {len(candidates)} candidate medicine(s). "
                    "Please verify each item before running the safety check."
                ),
                requires_verification=True,
            )
        except Exception:
            # Fall back cleanly to local OCR
            pass

    # 2. Local PDF / RapidOCR extraction
    try:
        if content_type == "application/pdf":
            lines = _extract_lines_with_pypdf(contents)
        else:
            lines = _extract_lines_with_rapidocr(contents)
    except ImportError as exc:
        raise DomainError(
            code="OCR_NOT_CONFIGURED",
            message="Local OCR dependencies are not installed yet.",
            details=(
                "Run 'pip install -r requirements.txt' in hc04-backend to install "
                f"rapidocr-onnxruntime and pypdf ({exc})."
            ),
            status_code=501,
        ) from exc
    except Exception as exc:
        raise DomainError(
            code="ANALYSIS_FAILED",
            message="Failed to read text from the uploaded prescription file.",
            details=str(exc),
            status_code=422,
        ) from exc

    candidates = parse_medication_candidates(lines, db=db)
    message = (
        f"Extracted {len(candidates)} candidate medicine(s). Please verify before checking safety."
        if candidates
        else "No clear medicine entries could be detected. Please add medicines manually or via search."
    )
    return PrescriptionExtractResponse(
        status="extracted" if candidates else "no_matches",
        extracted_medications=candidates,
        message=message,
        requires_verification=True,
    )
