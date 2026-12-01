import re

_DOSAGE_UNITS_RE = re.compile(
    r"\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)\b",
    flags=re.IGNORECASE,
)
_FORM_WORDS_RE = re.compile(
    r"\b(?:tablet|tablets|tab|tabs|capsule|capsules|cap|caps|syrup|gel|injection|inj|sr|xr|er|dt|dsr|plus)\b",
    flags=re.IGNORECASE,
)
_PUNCT_RE = re.compile(r"[^a-z0-9+\s]")
_WHITESPACE_RE = re.compile(r"\s+")


def normalize_medicine_text(raw: str) -> str:
    """Normalize a raw medicine or brand string for deterministic & fuzzy matching.

    Strips dosage strengths (e.g., '500 mg'), common dosage forms ('tablet', 'cap'),
    punctuation, and extra whitespace, returning a lowercase string.
    """
    text = raw.strip().lower()
    text = _DOSAGE_UNITS_RE.sub(" ", text)
    text = _FORM_WORDS_RE.sub(" ", text)
    text = _PUNCT_RE.sub(" ", text)
    text = _WHITESPACE_RE.sub(" ", text).strip()
    return text


def normalize_token_compact(raw: str) -> str:
    """Return alphanumeric-only lowercase representation for spacing-insensitive comparisons."""
    cleaned = normalize_medicine_text(raw)
    return re.sub(r"[^a-z0-9]", "", cleaned)
