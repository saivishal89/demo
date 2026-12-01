from sqlalchemy.orm import Session

from app.services.ocr_service import parse_medication_candidates


def test_parse_sample_hospital_prescription_lines(db: Session) -> None:
    lines = [
        "CITY CARE MULTISPECIALITY HOSPITAL",
        "SAMPLE DOCUMENT — FICTIONAL PATIENT / NOT FOR MEDICAL USE",
        "Patient: Ramesh Kumar",
        "Age: 68 years",
        "Patient ID: HC04-TEST-0021",
        "Date: 01/12/2026",
        "Diagnosis: Type 2 Diabetes · Hypertension · Cardiac condition",
        "Prescribed medication list (test data):",
        "1. Warfarin — 5 mg",
        "2. Ibuprofen — 400 mg",
        "3. Lisinopril — 10 mg",
        "4. Potassium Chloride — 600 mg",
        "5. Metformin — 500 mg",
        "Doctor: Dr. A. Sharma (Fictional)",
        "Hospital Registration: TEST-0001",
    ]

    candidates = parse_medication_candidates(lines, db=db)
    names = [item.suggested_name for item in candidates]

    assert names == [
        "Warfarin",
        "Ibuprofen",
        "Lisinopril",
        "Potassium Chloride",
        "Metformin",
    ]
    assert [item.strength for item in candidates] == [
        "5 mg",
        "400 mg",
        "10 mg",
        "600 mg",
        "500 mg",
    ]
    assert all(item.requires_user_confirmation for item in candidates)
