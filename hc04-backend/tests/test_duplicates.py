from sqlalchemy.orm import Session

from app.services.duplicate_detector import detect_duplicate_ingredients
from app.services.medicine_matcher import match_medicine


def test_duplicate_ingredient_across_distinct_brands(db: Session) -> None:
    meds = [
        match_medicine(db, "Dolo 650"),
        match_medicine(db, "Combiflam"),
    ]
    duplicates = detect_duplicate_ingredients(meds)
    assert len(duplicates) == 1
    dup = duplicates[0]
    assert dup.type == "duplicate_ingredient"
    assert dup.severity == "moderate"
    assert dup.color == "orange"
    assert dup.shared_ingredients == ["paracetamol"]
    assert dup.medications_involved == ["Dolo 650", "Combiflam"]


def test_distinct_ingredients_produce_no_duplicates(db: Session) -> None:
    meds = [
        match_medicine(db, "Glycomet"),
        match_medicine(db, "Atorva"),
    ]
    duplicates = detect_duplicate_ingredients(meds)
    assert duplicates == []
