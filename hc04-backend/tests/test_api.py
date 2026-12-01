from fastapi.testclient import TestClient


def test_health_endpoint(client: TestClient) -> None:
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["reference_coverage"]["medicines"] >= 20


def test_medicine_search_endpoint(client: TestClient) -> None:
    resp = client.get("/api/v1/medicines/search", params={"q": "para"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["total"] >= 1
    assert body["results"][0]["generic_name"]


def test_full_analysis_and_reports_flow(client: TestClient) -> None:
    payload = {
        "patient": {
            "age": 60,
            "sex": "male",
            "conditions": ["diabetes", "hypertension"],
            "allergies": [],
            "kidney_status": "unknown",
            "preferred_language": "en",
        },
        "medications": [
            {"name": "Warf", "strength": "5 mg", "dose": "1 tablet", "frequency": "once daily"},
            {"name": "Ecosprin", "strength": "75 mg", "dose": "1 tablet", "frequency": "once daily"},
            {"name": "Dolo 650", "strength": "650 mg", "dose": "1 tablet", "frequency": "as needed"},
            {"name": "Combiflam", "dose": "1 tablet", "frequency": "twice daily"},
            {"name": "UnknownMysteryDrug"},
        ],
    }

    resp = client.post("/api/v1/analysis/check", json=payload)
    assert resp.status_code == 200
    data = resp.json()

    assert data["status"] == "completed"
    assert data["summary"]["medications_submitted"] == 5
    assert data["summary"]["medications_matched"] == 4
    assert data["summary"]["unmatched_medications"] == 1
    assert data["summary"]["interaction_alerts"] >= 1
    assert data["summary"]["duplicate_alerts"] == 1
    assert all(alert["color"] != "green" for alert in data["alerts"])

    analysis_id = data["analysis_id"]

    # Retrieve persisted analysis
    get_resp = client.get(f"/api/v1/analysis/{analysis_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["analysis_id"] == analysis_id

    # Retrieve JSON report
    rep_resp = client.get(f"/api/v1/reports/{analysis_id}")
    assert rep_resp.status_code == 200
    rep_data = rep_resp.json()
    assert rep_data["analysis_id"] == analysis_id
    assert len(rep_data["next_steps"]) >= 1

    # Download PDF report
    pdf_resp = client.get(f"/api/v1/reports/{analysis_id}/pdf")
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert pdf_resp.content.startswith(b"%PDF")


def test_no_interaction_notice_never_claims_completely_safe(client: TestClient) -> None:
    payload = {
        "medications": [
            {"name": "Thyronorm"},
            {"name": "Cetirizine"},
        ]
    }
    resp = client.post("/api/v1/analysis/check", json=payload)
    assert resp.status_code == 200
    body = resp.json()
    assert body["summary"]["interaction_alerts"] == 0
    assert "No known interaction found" in body["no_interaction_notice"]
    assert "completely safe" not in body["no_interaction_notice"].lower()


def test_validation_error_uses_standard_envelope(client: TestClient) -> None:
    resp = client.post("/api/v1/analysis/check", json={"medications": []})
    assert resp.status_code == 422
    body = resp.json()
    assert body["error"]["code"] == "INVALID_REQUEST"


def test_missing_analysis_returns_404_envelope(client: TestClient) -> None:
    resp = client.get("/api/v1/analysis/AN-DOES-NOT-EXIST")
    assert resp.status_code == 404
    body = resp.json()
    assert body["error"]["code"] == "ANALYSIS_NOT_FOUND"


def test_multilingual_report_instructions_and_alerts(client: TestClient) -> None:
    payload = {
        "patient": {"preferred_language": "ml"},
        "medications": [
            {"name": "Warf", "dose": "1 tablet", "frequency": "once daily", "route": "oral"},
            {"name": "Ecosprin", "dose": "1 tablet", "frequency": "twice daily", "route": "oral"},
        ],
    }
    resp = client.post("/api/v1/analysis/check", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["medications"][0]["localized_instruction"]
    assert data["alerts"][0]["localized_explanation"]

    rep_resp = client.get(f"/api/v1/reports/{data['analysis_id']}")
    assert rep_resp.status_code == 200
    rep = rep_resp.json()
    assert rep["localized_disclaimer"]
    assert len(rep["localized_next_steps"]) >= 1


def test_extract_rejects_unsupported_file_format(client: TestClient) -> None:
    resp = client.post(
        "/api/v1/medicines/extract",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert resp.status_code == 415
    assert resp.json()["error"]["code"] == "UNSUPPORTED_FILE"
