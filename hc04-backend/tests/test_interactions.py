from sqlalchemy.orm import Session

from app.schemas.analysis import PatientContext
from app.services.interaction_checker import check_interactions
from app.services.medicine_matcher import match_medicine


def test_high_risk_interaction_detected(db: Session) -> None:
    meds = [
        match_medicine(db, "Warf"),
        match_medicine(db, "Ecosprin"),
    ]
    alerts = check_interactions(db, meds, PatientContext())
    assert len(alerts) == 1
    alert = alerts[0]
    assert alert.type == "drug_interaction"
    assert alert.severity == "high"
    assert alert.color == "red"
    assert alert.source.reference_id == "INT-001"


def test_no_duplicate_pair_alerts_for_combo_drugs(db: Session) -> None:
    # Aspirin + Clopidogrel (Clopilet A) with Omez (Omeprazole) triggers INT-004 once
    meds = [
        match_medicine(db, "Clopilet A"),
        match_medicine(db, "Omez"),
    ]
    alerts = check_interactions(db, meds, PatientContext())
    assert len(alerts) == 1
    assert alerts[0].source.reference_id == "INT-004"


def test_no_known_interaction_returns_empty_alerts(db: Session) -> None:
    meds = [
        match_medicine(db, "Thyronorm"),
        match_medicine(db, "Cetirizine"),
    ]
    alerts = check_interactions(db, meds, PatientContext())
    assert alerts == []


def test_penicillin_allergy_flags_amoxicillin(db: Session) -> None:
    meds = [match_medicine(db, "Augmentin")]
    patient = PatientContext(allergies=["penicillin"])
    alerts = check_interactions(db, meds, patient)
    assert len(alerts) == 1
    assert alerts[0].type == "allergy_precaution"
    assert alerts[0].severity == "high"
