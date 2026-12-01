from typing import Literal

SeverityLevel = Literal["high", "moderate", "caution", "unknown"]
SeverityColor = Literal["red", "orange", "yellow", "gray"]

_RISK_TABLE: dict[str, tuple[str, SeverityColor, str]] = {
    "high": (
        "High risk",
        "red",
        "Prompt professional review",
    ),
    "moderate": (
        "Moderate risk",
        "orange",
        "Review with doctor or pharmacist",
    ),
    "caution": (
        "Caution",
        "yellow",
        "Review precautions and monitoring",
    ),
    "unknown": (
        "Unable to verify",
        "gray",
        "Verify medicine details with pharmacist or doctor",
    ),
}


def classify_risk(severity: str) -> tuple[SeverityLevel, str, SeverityColor, str]:
    """Deterministically map reference severity to UI label, color, and action.

    Never returns 'green' to avoid implying guaranteed safety.
    """
    normalized = severity.strip().lower()
    if normalized not in _RISK_TABLE:
        normalized = "unknown"
    label, color, action = _RISK_TABLE[normalized]
    return normalized, label, color, action  # type: ignore[return-value]
