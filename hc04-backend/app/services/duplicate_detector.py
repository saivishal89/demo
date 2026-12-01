from collections import defaultdict

from app.schemas.analysis import DuplicateAlertOut
from app.services.explanation_service import explain_duplicate
from app.services.medicine_matcher import MatchedMedicineResult
from app.services.risk_engine import classify_risk


def detect_duplicate_ingredients(
    matched_results: list[MatchedMedicineResult],
    language: str = "en",
) -> list[DuplicateAlertOut]:
    """Identify active ingredients shared across two or more submitted medications."""
    ingredient_to_meds: dict[str, list[str]] = defaultdict(list)

    for item in matched_results:
        if item.match_status != "matched":
            continue
        display_label = item.input_name
        for ingredient in item.active_ingredients:
            ingredient_to_meds[ingredient].append(display_label)

    # Group pairs/sets of medications that share one or more ingredients
    med_group_to_ingredients: dict[tuple[str, ...], list[str]] = defaultdict(list)
    for ingredient, meds in ingredient_to_meds.items():
        if len(meds) < 2:
            continue
        key = tuple(meds)
        med_group_to_ingredients[key].append(ingredient)

    duplicates: list[DuplicateAlertOut] = []
    severity, severity_label, color, action = classify_risk("moderate")

    for idx, (med_group, shared_ingredients) in enumerate(
        sorted(med_group_to_ingredients.items()),
        start=1,
    ):
        meds_list = list(med_group)
        shared_sorted = sorted(shared_ingredients)
        plain, localized = explain_duplicate(meds_list, shared_sorted, language=language)
        duplicates.append(
            DuplicateAlertOut(
                alert_id=f"DUP-{idx:03d}",
                type="duplicate_ingredient",
                severity=severity,
                severity_label=severity_label,
                color=color,
                action=action,
                medications_involved=meds_list,
                shared_ingredients=shared_sorted,
                message=(
                    f"These medicines share an overlapping active ingredient "
                    f"({', '.join(shared_sorted)})."
                ),
                plain_explanation=plain,
                localized_explanation=localized,
                recommendation="Ask your doctor or pharmacist to review this combination.",
            )
        )

    return duplicates
