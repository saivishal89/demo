from sqlalchemy.orm import Session

from app.services.medicine_matcher import match_medicine, search_medicines


def test_exact_generic_and_dosage_normalization(db: Session) -> None:
    res = match_medicine(db, "PARACETAMOL 500MG tablet")
    assert res.match_status == "matched"
    assert res.confidence == 1.0
    assert res.generic_name == "Paracetamol"
    assert res.active_ingredients == ("paracetamol",)


def test_indian_brand_name_matches_generic(db: Session) -> None:
    res = match_medicine(db, "Dolo 650")
    assert res.match_status == "matched"
    assert res.confidence == 1.0
    assert res.generic_name == "Paracetamol"
    assert "paracetamol" in res.active_ingredients


def test_fuzzy_typo_matches_with_high_confidence(db: Session) -> None:
    res = match_medicine(db, "Metformn 500mg")
    assert res.match_status == "matched"
    assert res.confidence >= 0.78
    assert res.generic_name == "Metformin"


def test_unknown_medicine_is_unmatched_never_guessed(db: Session) -> None:
    res = match_medicine(db, "ZxqvMysteryPill 999mg")
    assert res.match_status == "unmatched"
    assert res.medicine_id is None
    assert res.active_ingredients == ()


def test_search_medicines_returns_brands_and_generics(db: Session) -> None:
    items = search_medicines(db, "glycomet")
    assert len(items) >= 1
    assert any(item.generic_name == "Metformin" for item in items)
