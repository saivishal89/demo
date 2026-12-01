import re

from app.config import settings


_STRENGTH_RE = re.compile(
    r"^\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)(?:\s*[+/]\s*\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%))*$",
    flags=re.IGNORECASE,
)

ALLOWED_UPLOAD_CONTENT_TYPES = {
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "application/pdf",
}


class DomainError(Exception):
    """Application exception mapped to the standard HC-04 error JSON envelope."""

    def __init__(self, code: str, message: str, details: str = "", status_code: int = 400):
        super().__init__(message)
        self.code = code
        self.message = message
        self.details = details
        self.status_code = status_code


def validate_strength_format(strength: str | None) -> str | None:
    """Validate optional strength format (e.g. '500 mg' or '400 mg + 325 mg')."""
    if strength is None:
        return None
    cleaned = strength.strip()
    if not cleaned:
        return None
    if not _STRENGTH_RE.match(cleaned):
        raise ValueError(
            "Strength must use a valid unit such as '500 mg', '25 mcg', or '400 mg + 325 mg'."
        )
    return cleaned


def validate_upload_file(content_type: str | None, size_bytes: int) -> None:
    """Validate prescription upload MIME type and byte size against limits."""
    if not content_type or content_type.lower() not in ALLOWED_UPLOAD_CONTENT_TYPES:
        raise DomainError(
            code="UNSUPPORTED_FILE",
            message="Unsupported prescription file format.",
            details="Allowed formats: PNG, JPEG, WEBP, or PDF.",
            status_code=415,
        )
    if size_bytes > settings.max_upload_file_bytes:
        raise DomainError(
            code="FILE_TOO_LARGE",
            message="Uploaded file exceeds the allowed size limit.",
            details=f"Maximum allowed file size is {settings.max_upload_file_bytes // (1024 * 1024)} MB.",
            status_code=413,
        )
