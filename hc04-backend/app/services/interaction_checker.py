from sqlalchemy.orm import Session

from app.database.models import Ingredient, Interaction
from app.schemas.analysis import AlertSource, PatientContext, SafetyAlertOut
from app.services.explanation_service import explain_interaction
from app.services.medicine_matcher import MatchedMedicineResult
from app.services.risk_engine import classify_risk


_PENICILLIN_CLASS_INGREDIENTS = {"amoxicillin", "clavulanic_acid"}


def check_interactions(
    db: Session,
    matched_results: list[MatchedMedicineResult],
    patient: PatientContext | None = None,
) -> list[SafetyAlertOut]:
    """Check unique medication pairs against the reference interaction rules.

    Also checks optional patient allergy disclosures against matched ingredients.
    """
    language = patient.preferred_language if patient else "en"
    matched_indexed = [
        (idx, item)
        for idx, item in enumerate(matched_results)
        if item.match_status == "matched"
    ]

    ingredients_by_id = {ing.id: ing.name for ing in db.query(Ingredient).all()}
    interaction_lookup: dict[tuple[str, str], Interaction] = {}
    for row in db.query(Interaction).all():
        name_a = ingredients_by_id.get(row.ingredient_a)
        name_b = ingredients_by_id.get(row.ingredient_b)
        if not name_a or not name_b:
            continue
        pair_key = tuple(sorted((name_a, name_b)))
        interaction_lookup[(pair_key[0], pair_key[1])] = row

    alerts: list[SafetyAlertOut] = []
    seen_pair_rules: set[tuple[int, int, str]] = set()
    alert_counter = 1

    # 1. Pairwise drug-drug interactions across unique pairs (i < j)
    for pos_a in range(len(matched_indexed)):
        idx_a, med_a = matched_indexed[pos_a]
        for pos_b in range(pos_a + 1, len(matched_indexed)):
            idx_b, med_b = matched_indexed[pos_b]

            for ing_a in med_a.active_ingredients:
                for ing_b in med_b.active_ingredients:
                    if ing_a == ing_b:
                        continue
                    pair_key = tuple(sorted((ing_a, ing_b)))
                    rule = interaction_lookup.get((pair_key[0], pair_key[1]))
                    if rule is None:
                        continue

                    dedup_key = (idx_a, idx_b, rule.id)
                    if dedup_key in seen_pair_rules:
                        continue
                    seen_pair_rules.add(dedup_key)

                    severity, severity_label, color, action = classify_risk(rule.severity)
                    involved = [med_a.input_name, med_b.input_name]
                    plain, localized = explain_interaction(
                        medications_involved=involved,
                        severity=severity,
                        reference_description=rule.description,
                        recommendation=rule.recommendation,
                        language=language,
                    )

                    alerts.append(
                        SafetyAlertOut(
                            alert_id=f"ALT-{alert_counter:03d}",
                            type="drug_interaction",
                            severity=severity,
                            severity_label=severity_label,
                            color=color,
                            action=action,
                            medications_involved=involved,
                            title=f"Potential interaction: {med_a.input_name} + {med_b.input_name}",
                            description=rule.description,
                            plain_explanation=plain,
                            localized_explanation=localized,
                            recommendation=rule.recommendation,
                            source=AlertSource(
                                database=rule.source,
                                reference_id=rule.id,
                            ),
                        )
                    )
                    alert_counter += 1

    # 2. Voluntary allergy precaution check (deterministic)
    if patient and patient.allergies:
        allergy_terms = {a.strip().lower() for a in patient.allergies if a.strip()}
        for _, med in matched_indexed:
            matched_allergy = False
            for ing in med.active_ingredients:
                if ing in allergy_terms or (
                    "penicillin" in allergy_terms and ing in _PENICILLIN_CLASS_INGREDIENTS
                ):
                    matched_allergy = True
                    break
            if matched_allergy:
                severity, severity_label, color, action = classify_risk("high")
                desc = (
                    f"{med.input_name} contains an ingredient related to a listed allergy "
                    f"({', '.join(patient.allergies)})."
                )
                rec = (
                    "Confirm with your doctor or pharmacist before taking this medicine "
                    "given your listed allergy history."
                )
                plain, localized = explain_interaction(
                    medications_involved=[med.input_name],
                    severity=severity,
                    reference_description=desc,
                    recommendation=rec,
                    language=language,
                )
                alerts.append(
                    SafetyAlertOut(
                        alert_id=f"ALT-{alert_counter:03d}",
                        type="allergy_precaution",
                        severity=severity,
                        severity_label=severity_label,
                        color=color,
                        action=action,
                        medications_involved=[med.input_name],
                        title=f"Allergy precaution: {med.input_name}",
                        description=desc,
                        plain_explanation=plain,
                        localized_explanation=localized,
                        recommendation=rec,
                        source=AlertSource(
                            database="Patient Allergy Cross-Check",
                            reference_id="ALG-001",
                        ),
                    )
                )
                alert_counter += 1

    severity_rank = {"high": 0, "moderate": 1, "caution": 2, "unknown": 3}
    alerts.sort(key=lambda a: (severity_rank.get(a.severity, 9), a.alert_id))
    return alerts
