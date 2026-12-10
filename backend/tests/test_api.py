from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.auth import password_hash
from app.database import AdminUser, AuthOtpChallenge, Base, get_db
from app.main import app


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("LOKSETU_JWT_SECRET", "test-secret-with-more-than-thirty-two-characters")
    monkeypatch.setenv("LOKSETU_COOKIE_SECURE", "false")
    monkeypatch.setenv("LOKSETU_ADMIN_MOBILE", "9876543210")
    monkeypatch.setenv("MSG91_AUTH_KEY", "test-auth-key")
    monkeypatch.setenv("MSG91_TEMPLATE_ID", "test-template-id")
    monkeypatch.setattr("app.main.send_msg91_otp", lambda _mobile: None)
    monkeypatch.setattr(
        "app.main.verify_msg91_otp",
        lambda _mobile, otp: otp == "123456",
    )
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(test_engine)

    def override_get_db():
        with Session(test_engine) as db:
            yield db

    app.dependency_overrides[get_db] = override_get_db
    with Session(test_engine) as db:
        db.add(
            AdminUser(
                email="admin@example.com",
                password_hash=password_hash.hash("TestAdminPassword123!"),
                role="admin",
                is_active=True,
            )
        )
        db.commit()

    test_client = TestClient(app)
    login = test_client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "TestAdminPassword123!"},
    )
    assert login.status_code == 202
    challenge_id = login.json()["challenge_id"]
    verified = test_client.post(
        "/api/v1/auth/login/verify-otp",
        json={"challenge_id": challenge_id, "otp": "123456"},
    )
    assert verified.status_code == 200
    with Session(test_engine) as db:
        challenge = db.get(AuthOtpChallenge, challenge_id)
        assert challenge is not None
        challenge.created_at = datetime.now(timezone.utc) - timedelta(minutes=2)
        db.commit()
    yield test_client
    app.dependency_overrides.clear()
    test_engine.dispose()


def test_health(client: TestClient):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_admin_login_explains_missing_auth_configuration(client: TestClient, monkeypatch):
    monkeypatch.delenv("LOKSETU_JWT_SECRET")
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "TestAdminPassword123!"},
    )
    assert response.status_code == 503
    detail = response.json()["detail"]
    assert "setup_admin.py" in detail
    assert "restart the API" in detail


def test_bengali_grievance_preview(client: TestClient):
    response = client.post(
        "/api/v1/grievances/preview",
        json={
            "message": "আমার বৃত্তির টাকা এখনও আসেনি",
            "language": "bn",
            "district": "Kolkata",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["reference_id"].startswith("LK-")
    assert body["category"] == "Scholarship payment"
    assert body["status"] == "PREVIEW_ONLY"


def test_create_and_track_grievance_persists_without_exposing_message(client: TestClient):
    response = client.post(
        "/api/v1/grievances",
        json={
            "message": "There is no water supply",
            "language": "en",
            "district": "Howrah",
        },
    )
    assert response.status_code == 200
    record = response.json()
    tracking_response = client.get(f"/api/v1/tracking/{record['reference_id']}")
    tracking = tracking_response.json()
    assert tracking["found"] is True
    assert tracking["record"]["status"] == "SUBMITTED"
    assert "message" not in tracking_response.text
    assert client.get("/api/v1/grievances").status_code == 200


def test_scheme_relevance_check(client: TestClient):
    response = client.post(
        "/api/v1/schemes/check",
        json={
            "state": "West Bengal",
            "age": 17,
            "gender": "female",
            "occupation": "student",
            "annual_income": "below_1_lakh",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["count"] >= 2
    assert any(match["name"] == "Kanyashree" for match in body["matches"])
    assert "official_url" in body["matches"][0]


def test_analytics_aggregates_records_and_suppresses_small_groups(client: TestClient):
    for index in range(5):
        response = client.post(
            "/api/v1/grievances",
            json={
                "message": f"Analytics test request {index}",
                "language": "en",
                "district": "AnalyticsTest",
            },
        )
        assert response.status_code == 200

    response = client.get("/api/v1/analytics/overview?district=AnalyticsTest")
    assert response.status_code == 200
    body = response.json()
    assert body["total_grievances"] == 5
    assert body["grievance_categories"] == [
        {"label": "General public service", "count": 5}
    ]
    assert "message" not in body
    assert "Analytics test request" not in response.text

    client.post(
        "/api/v1/grievances",
        json={
            "message": "A private request outside the reportable threshold",
            "language": "en",
            "district": "SingleCitizenDistrict",
        },
    )
    suppressed = client.get(
        "/api/v1/analytics/overview?district=SingleCitizenDistrict"
    ).json()
    assert suppressed["total_grievances"] is None
    assert suppressed["districts"] == [
        {"label": "Withheld (small groups)", "count": None}
    ]
    assert suppressed["filter_options"]["districts"] == []
    assert suppressed["resolution_rate"] is None


def test_admin_status_updates_are_private_and_appear_in_tracking(client: TestClient):
    created = client.post(
        "/api/v1/grievances",
        json={
            "message": "A private status tracking test",
            "language": "en",
            "district": "StatusTest",
        },
    ).json()
    reference_id = created["reference_id"]

    under_review = client.post(
        f"/api/v1/grievances/{reference_id}/status",
        json={"status": "UNDER_REVIEW"},
    )
    assert under_review.status_code == 200
    resolved = client.post(
        f"/api/v1/grievances/{reference_id}/status",
        json={"status": "RESOLVED"},
    )
    assert resolved.status_code == 200

    tracking = client.get(f"/api/v1/tracking/{reference_id}")
    assert [item["status"] for item in tracking.json()["timeline"]] == [
        "SUBMITTED",
        "UNDER_REVIEW",
        "RESOLVED",
    ]
    assert "private status tracking test" not in tracking.text

    snapshot = client.get("/api/v1/analytics/overview?district=StatusTest").json()
    assert snapshot["resolved_grievances"] is None
    assert snapshot["resolution_rate"] is None
    assert snapshot["median_resolution_hours"] is None

    client.cookies.clear()
    unauthorized = client.post(
        f"/api/v1/grievances/{reference_id}/status",
        json={"status": "SUBMITTED"},
    )
    assert unauthorized.status_code == 401


def test_analytics_requires_admin_session(client: TestClient):
    client.cookies.clear()
    response = client.get("/api/v1/analytics/overview")
    assert response.status_code == 401


def test_analytics_rejects_reversed_date_range(client: TestClient):
    response = client.get(
        "/api/v1/analytics/overview?start_date=2026-12-10&end_date=2026-12-01"
    )
    assert response.status_code == 422


def test_forecast_does_not_invent_data_when_history_is_insufficient(client: TestClient):
    response = client.post("/api/v1/analytics/forecasts/run", json={"days": 30})
    assert response.status_code == 200
    body = response.json()
    assert body["available"] is False
    assert body["forecast"] == []
    assert "eight weeks" in body["reason"]
    history = client.get("/api/v1/analytics/forecasts").json()
    assert history[0]["id"] == body["id"]
    assert history[0]["status"] == "insufficient_data"


def test_root_cause_analysis_persists_only_aggregate_patterns(client: TestClient):
    for index in range(5):
        client.post(
            "/api/v1/grievances",
            json={
                "message": f"Water supply complaint {index}",
                "language": "en",
                "district": "Howrah",
                "category": "Water supply",
            },
        )
    analyzed = client.post("/api/v1/analytics/root-causes/analyze?district=Howrah")
    assert analyzed.status_code == 200
    finding = analyzed.json()["findings"][0]
    assert finding["evidence_count"] == 5
    assert "not evidence of a cause" in finding["limitation"]
    stored = client.get("/api/v1/analytics/root-causes").json()["findings"]
    assert stored[0]["id"] == finding["id"]


def test_recommendations_require_evidence_and_human_review(client: TestClient):
    for index in range(5):
        created = client.post(
            "/api/v1/grievances",
            json={
                "message": f"Water service report {index}",
                "language": "en",
                "district": "Howrah",
                "category": "Water supply",
            },
        )
        assert created.status_code == 200

    generated = client.post("/api/v1/analytics/recommendations/generate")
    assert generated.status_code == 200
    assert generated.json()["created_count"] == 1
    items = client.get("/api/v1/analytics/recommendations").json()["recommendations"]
    assert len(items) == 1
    assert items[0]["evidence_count"] == 5
    review_path = f"/api/v1/analytics/recommendations/{items[0]['id']}/review"
    accepted = client.post(
        review_path,
        json={"decision": "accepted", "note": "Review with the water department."},
    )
    assert accepted.status_code == 200
    assert accepted.json()["status"] == "accepted"
    assert client.post(
        review_path,
        json={"decision": "rejected", "note": "Already reviewed."},
    ).status_code == 409


def test_report_download_contains_aggregates_not_citizen_messages(client: TestClient):
    for index in range(5):
        client.post(
            "/api/v1/grievances",
            json={
                "message": f"Private report message {index}",
                "language": "en",
                "district": "Kolkata",
            },
        )
    generated = client.post("/api/v1/analytics/reports/generate", json={})
    assert generated.status_code == 200
    report_id = generated.json()["id"]
    export = client.get(f"/api/v1/analytics/reports/{report_id}/download?format=csv")
    assert export.status_code == 200
    assert "Private report message" not in export.text
    assert "General public service" in export.text
    workbook = client.get(f"/api/v1/analytics/reports/{report_id}/download?format=xlsx")
    assert workbook.status_code == 200
    assert workbook.content.startswith(b"PK")
    pdf = client.get(f"/api/v1/analytics/reports/{report_id}/download?format=pdf")
    assert pdf.status_code == 200
    assert pdf.content.startswith(b"%PDF")


def test_citizen_registration_and_login_marks_otp_pending(client: TestClient):
    registration = client.post(
        "/api/v1/auth/citizens/register",
        json={
            "full_name": "Asha Das",
            "mobile": "9876543210",
            "email": None,
            "password": "a-long-citizen-password",
            "preferred_language": "bn",
            "state": "West Bengal",
            "district": "Kolkata",
        },
    )
    assert registration.status_code == 201
    assert registration.json()["verification_status"] == "pending_otp"
    assert "password" not in registration.json()
    challenge_id = registration.json()["challenge_id"]
    assert challenge_id

    verification = client.post(
        "/api/v1/auth/citizens/verify-otp",
        json={"challenge_id": challenge_id, "otp": "123456"},
    )
    assert verification.status_code == 200
    assert verification.json()["verification_status"] == "verified"

    login = client.post(
        "/api/v1/auth/citizens/login",
        json={"mobile": "9876543210", "password": "a-long-citizen-password"},
    )
    assert login.status_code == 200
    assert login.json()["verification_status"] == "verified"
    assert client.get("/api/v1/auth/citizens/me").status_code == 200
    client.cookies.clear()
    assert client.get("/api/v1/analytics/overview").status_code == 401


def test_citizen_registration_validates_mobile_and_duplicate(client: TestClient):
    payload = {
        "full_name": "Asha Das",
        "mobile": "123",
        "password": "a-long-citizen-password",
        "preferred_language": "bn",
        "state": "West Bengal",
    }
    assert client.post("/api/v1/auth/citizens/register", json=payload).status_code == 422
    payload["mobile"] = "9876543210"
    assert client.post("/api/v1/auth/citizens/register", json=payload).status_code == 201
    assert client.post("/api/v1/auth/citizens/register", json=payload).status_code == 409


def test_admin_login_requires_otp_before_session(client: TestClient):
    client.cookies.clear()
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "TestAdminPassword123!"},
    )
    assert login.status_code == 202
    assert "set-cookie" not in login.headers

    challenge_id = login.json()["challenge_id"]
    invalid = client.post(
        "/api/v1/auth/login/verify-otp",
        json={"challenge_id": challenge_id, "otp": "000000"},
    )
    assert invalid.status_code == 400
    verified = client.post(
        "/api/v1/auth/login/verify-otp",
        json={"challenge_id": challenge_id, "otp": "123456"},
    )
    assert verified.status_code == 200
    assert "loksetu_admin_session=" in verified.headers["set-cookie"]


def test_otp_resend_is_throttled(client: TestClient):
    client.cookies.clear()
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "TestAdminPassword123!"},
    )
    assert login.status_code == 202
    resend = client.post(
        "/api/v1/auth/otp/resend",
        json={"challenge_id": login.json()["challenge_id"]},
    )
    assert resend.status_code == 429


def test_citizen_registration_requires_otp_configuration(client: TestClient, monkeypatch):
    monkeypatch.delenv("MSG91_AUTH_KEY")
    response = client.post(
        "/api/v1/auth/citizens/register",
        json={
            "full_name": "Asha Das",
            "mobile": "9876543210",
            "password": "a-long-citizen-password",
            "preferred_language": "bn",
            "state": "West Bengal",
        },
    )
    assert response.status_code == 503
    assert "MSG91_AUTH_KEY" in response.json()["detail"]
