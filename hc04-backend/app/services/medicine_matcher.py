from dataclasses import dataclass

from rapidfuzz import fuzz
from sqlalchemy.orm import Session, selectinload

from app.config import settings
from app.database.models import Medicine, MedicineIngredient
from app.schemas.medicine import MedicineSearchItem
from app.utils.normalizer import normalize_medicine_text, normalize_token_compact


@dataclass(frozen=True)
class MatchedMedicineResult:
    """Internal result of matching a user-supplied medication string."""

    input_name: str
    match_status: str  # "matched" | "unmatched"
    confidence: float
    medicine_id: str | None = None
    normalized_name: str | None = None
    generic_name: str | None = None
    active_ingredients: tuple[str, ...] = ()


def _split_pipe(value: str) -> list[str]:
    return [part.strip() for part in value.split("|") if part.strip()]


def _load_catalog(db: Session) -> list[Medicine]:
    return (
        db.query(Medicine)
        .options(
            selectinload(Medicine.ingredient_links).selectinload(MedicineIngredient.ingredient)
        )
        .all()
    )


def _to_search_item(med: Medicine) -> MedicineSearchItem:
    ingredients = sorted(
        {link.ingredient.name for link in med.ingredient_links if link.ingredient is not None}
    )
    return MedicineSearchItem(
        medicine_id=med.id,
        generic_name=med.generic_name,
        brand_names=_split_pipe(med.brand_names),
        strengths=_split_pipe(med.strengths),
        dosage_forms=_split_pipe(med.dosage_forms),
        active_ingredients=ingredients,
    )


def search_medicines(db: Session, query: str, limit: int = 20) -> list[MedicineSearchItem]:
    """Search medicines by generic name, brand name, or active ingredient."""
    cleaned = query.strip().lower()
    if not cleaned:
        return []

    norm_q = normalize_medicine_text(cleaned)
    catalog = _load_catalog(db)
    scored: list[tuple[float, Medicine]] = []

    for med in catalog:
        brands = _split_pipe(med.brand_names)
        ingredients = [
            link.ingredient.name for link in med.ingredient_links if link.ingredient is not None
        ]
        aliases = [med.generic_name, *brands, *ingredients]

        best_score = 0.0
        for alias in aliases:
            alias_lower = alias.lower()
            alias_norm = normalize_medicine_text(alias)
            if alias_lower == cleaned or (norm_q and alias_norm == norm_q):
                best_score = max(best_score, 100.0)
            elif alias_lower.startswith(cleaned) or (norm_q and alias_norm.startswith(norm_q)):
                best_score = max(best_score, 95.0)
            elif cleaned in alias_lower or (norm_q and norm_q in alias_norm):
                best_score = max(best_score, 88.0)
            else:
                fuzzy = max(
                    fuzz.ratio(norm_q or cleaned, alias_norm or alias_lower),
                    fuzz.token_sort_ratio(norm_q or cleaned, alias_norm or alias_lower),
                )
                best_score = max(best_score, float(fuzzy))

        if best_score >= 60.0:
            scored.append((best_score, med))

    scored.sort(key=lambda item: (-item[0], item[1].generic_name))
    return [_to_search_item(med) for _, med in scored[:limit]]


def match_medicine(
    db: Session,
    raw_name: str,
    brand: str | None = None,
    threshold: float | None = None,
    catalog: list[Medicine] | None = None,
) -> MatchedMedicineResult:
    """Deterministically normalize and match a medication against the reference catalog.

    Never guesses below threshold; low-confidence matches are returned as 'unmatched'.
    """
    cutoff = threshold if threshold is not None else settings.match_confidence_threshold
    candidates_inputs = [raw_name]
    if brand and brand.strip():
        candidates_inputs.append(brand.strip())

    loaded_catalog = catalog if catalog is not None else _load_catalog(db)
    best_med: Medicine | None = None
    best_matched_label: str | None = None
    best_confidence = 0.0

    for candidate_text in candidates_inputs:
        raw_lower = candidate_text.strip().lower()
        norm_input = normalize_medicine_text(candidate_text)
        compact_input = normalize_token_compact(candidate_text)

        if not norm_input and not compact_input:
            continue

        for med in loaded_catalog:
            brands = _split_pipe(med.brand_names)
            aliases = [(med.generic_name, med.generic_name)]
            aliases.extend((b, b) for b in brands)

            for alias, display_label in aliases:
                alias_lower = alias.strip().lower()
                alias_norm = normalize_medicine_text(alias)
                alias_compact = normalize_token_compact(alias)

                # 1. Exact matches (case-insensitive / dosage-stripped / compact)
                if raw_lower == alias_lower or (norm_input and norm_input == alias_norm) or (
                    compact_input and compact_input == alias_compact
                ):
                    ingredients = tuple(
                        sorted(
                            {
                                link.ingredient.name
                                for link in med.ingredient_links
                                if link.ingredient is not None
                            }
                        )
                    )
                    return MatchedMedicineResult(
                        input_name=raw_name,
                        match_status="matched",
                        confidence=1.0,
                        medicine_id=med.id,
                        normalized_name=display_label if display_label in brands else med.generic_name,
                        generic_name=med.generic_name,
                        active_ingredients=ingredients,
                    )

                # 2. Fuzzy similarity only for inputs >= 3 chars
                if len(norm_input) < 3:
                    continue

                fuzzy_score = max(
                    fuzz.ratio(norm_input, alias_norm),
                    fuzz.token_sort_ratio(norm_input, alias_norm),
                ) / 100.0

                if fuzzy_score > best_confidence:
                    best_confidence = round(fuzzy_score, 3)
                    best_med = med
                    best_matched_label = (
                        display_label if display_label in brands else med.generic_name
                    )

    if best_med is not None and best_confidence >= cutoff:
        ingredients = tuple(
            sorted(
                {
                    link.ingredient.name
                    for link in best_med.ingredient_links
                    if link.ingredient is not None
                }
            )
        )
        return MatchedMedicineResult(
            input_name=raw_name,
            match_status="matched",
            confidence=best_confidence,
            medicine_id=best_med.id,
            normalized_name=best_matched_label or best_med.generic_name,
            generic_name=best_med.generic_name,
            active_ingredients=ingredients,
        )

    return MatchedMedicineResult(
        input_name=raw_name,
        match_status="unmatched",
        confidence=round(best_confidence, 3),
    )
