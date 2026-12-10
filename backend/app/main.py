import csv
import json
import os
from collections import Counter
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from io import BytesIO, StringIO
from math import ceil, sqrt
from statistics import mean, median, pstdev
from typing import Literal
from uuid import uuid4
from xml.sax.saxutils import escape

from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from openpyxl import Workbook
from pydantic import BaseModel, EmailStr, Field, field_validator
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy import select
from sqlalchemy.orm import Session
import statsmodels
from statsmodels.tsa.holtwinters import ExponentialSmoothing

from app.auth import (
    CITIZEN_COOKIE_NAME,
    COOKIE_NAME,
    authenticate_admin,
    issue_admin_session,
    issue_citizen_session,
    password_hash,
    require_admin,
    require_citizen,
    seed_environment_admin,
)
from app.database import (
    AdminUser,
    AuditEvent,
    AuthOtpChallenge,
    Base,
    CitizenAccount,
    ForecastRun,
    GovernanceReport,
    Grievance,
    GrievanceStatusEvent,
    Recommendation,
    RootCauseFinding,
    SessionLocal,
    engine,
    get_db,
)
from app.otp import ensure_msg91_configured, send_msg91_otp, verify_msg91_otp

ANALYTICS_PRIVACY_THRESHOLD = 5


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_environment_admin(db)
    yield


app = FastAPI(
    title="Jan Kalyan AI API",
    description="Multilingual governance and public-service intelligence platform",
    version="0.1.0",
    lifespan=lifespan,
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "LOKSETU_CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class AdminLogin(BaseModel):
    email: str = Field(min_length=3, max_length=320)
    password: str = Field(min_length=1, max_length=256)


class AdminSession(BaseModel):
    email: str
    role: str


class OtpChallengeResponse(BaseModel):
    challenge_id: str


class OtpVerificationRequest(BaseModel):
    challenge_id: str = Field(min_length=36, max_length=36)
    otp: str = Field(pattern=r"^[0-9]{4,8}$")


class OtpResendRequest(BaseModel):
    challenge_id: str = Field(min_length=36, max_length=36)


class CitizenRegistration(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    mobile: str = Field(pattern=r"^[6-9][0-9]{9}$")
    email: EmailStr | None = None
    password: str = Field(min_length=12, max_length=256)
    preferred_language: Literal["bn", "hi", "en"]
    state: str = Field(min_length=2, max_length=100)
    district: str | None = Field(default=None, max_length=120)

    @field_validator("full_name", "state")
    @classmethod
    def reject_blank_values(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("This field cannot be blank.")
        return normalized


class CitizenLogin(BaseModel):
    mobile: str = Field(pattern=r"^[6-9][0-9]{9}$")
    password: str = Field(min_length=1, max_length=256)


class CitizenSession(BaseModel):
    full_name: str
    mobile: str
    preferred_language: str
    state: str
    district: str | None
    verification_status: Literal["pending_otp", "verified"]
    challenge_id: str | None = None


class GrievanceRequest(BaseModel):
    message: str = Field(min_length=5, max_length=5000)
    language: Literal["bn", "hi", "en"]
    district: str | None = Field(default=None, max_length=120)


class GrievancePreview(BaseModel):
    reference_id: str
    category: str
    suggested_department: str
    explanation: str
    status: Literal["PREVIEW_ONLY"]


class GrievanceCreate(GrievanceRequest):
    category: str | None = Field(default=None, max_length=120)


class GrievanceRecord(BaseModel):
    reference_id: str
    message: str
    language: Literal["bn", "hi", "en"]
    district: str | None
    category: str
    suggested_department: str
    status: Literal["DRAFT", "SUBMITTED", "UNDER_REVIEW", "RESOLVED"]
    created_at: datetime


class SchemeCheckRequest(BaseModel):
    state: str = Field(min_length=2, max_length=100)
    age: int = Field(ge=0, le=120)
    gender: Literal["female", "male", "other"]
    occupation: Literal[
        "farmer",
        "student",
        "worker",
        "self-employed",
        "unemployed",
        "retired",
        "other",
    ]
    annual_income: Literal["below_1_lakh", "1_to_2_lakh", "2_to_5_lakh", "above_5_lakh"]


class RecommendationReview(BaseModel):
    decision: Literal["accepted", "rejected", "modified"]
    note: str = Field(min_length=3, max_length=1000)
    modified_action: str | None = Field(default=None, min_length=3, max_length=1000)


class GrievanceStatusUpdate(BaseModel):
    status: Literal["SUBMITTED", "UNDER_REVIEW", "RESOLVED"]


class CopilotQuery(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class ReportRequest(BaseModel):
    start_date: date | None = None
    end_date: date | None = None
    period_type: Literal["custom", "weekly", "monthly"] = "custom"
    department: str | None = Field(default=None, max_length=120)
    district: str | None = Field(default=None, max_length=120)
    category: str | None = Field(default=None, max_length=120)
    language: Literal["bn", "hi", "en"] | None = None


class ForecastRequest(BaseModel):
    days: Literal[7, 15, 30] = 7
    start_date: date | None = None
    end_date: date | None = None
    category: str | None = Field(default=None, max_length=120)
    department: str | None = Field(default=None, max_length=160)
    language: Literal["bn", "hi", "en"] | None = None
    metric: Literal["incoming", "pending"] = "incoming"


def _record_response(record: Grievance) -> GrievanceRecord:
    created_at = record.created_at
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    return GrievanceRecord(
        reference_id=record.reference_id,
        message=record.message,
        language=record.language,
        district=record.district,
        category=record.category,
        suggested_department=record.suggested_department,
        status=record.status,
        created_at=created_at,
    )


def _audit(db: Session, user: AdminUser, action: str, details: dict | None = None) -> None:
    db.add(
        AuditEvent(
            actor_email=user.email,
            action=action,
            metadata_json=json.dumps(details or {}, separators=(",", ":")),
        )
    )
    db.commit()


def _spreadsheet_safe(value: object) -> object:
    if isinstance(value, str) and value.startswith(("=", "+", "-", "@", "\t", "\r")):
        return "'" + value
    return value


def _utc_datetime(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value


def _start_otp_challenge(
    db: Session,
    *,
    purpose: str,
    subject: str,
    mobile: str,
) -> AuthOtpChallenge:
    ensure_msg91_configured()
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(minutes=15)
    recent = list(
        db.scalars(
            select(AuthOtpChallenge)
            .where(
                AuthOtpChallenge.purpose == purpose,
                AuthOtpChallenge.mobile == mobile,
                AuthOtpChallenge.created_at >= cutoff,
            )
            .order_by(AuthOtpChallenge.created_at.desc())
            .limit(5)
        )
    )
    if recent and (now - _utc_datetime(recent[0].created_at)).total_seconds() < 60:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Wait one minute before requesting another OTP.",
        )
    if len(recent) >= 5:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many OTP requests. Try again later.",
        )

    previous_challenges = list(
        db.scalars(
            select(AuthOtpChallenge).where(
                AuthOtpChallenge.purpose == purpose,
                AuthOtpChallenge.mobile == mobile,
                AuthOtpChallenge.consumed_at.is_(None),
            )
        )
    )
    for previous in previous_challenges:
        previous.consumed_at = now

    challenge = AuthOtpChallenge(
        id=str(uuid4()),
        purpose=purpose,
        subject=subject,
        mobile=mobile,
        created_at=now,
        expires_at=now + timedelta(minutes=5),
    )
    db.add(challenge)
    db.commit()

    try:
        send_msg91_otp(mobile)
    except HTTPException:
        challenge.consumed_at = now
        db.commit()
        raise
    return challenge


def _verify_otp_challenge(
    db: Session,
    *,
    challenge_id: str,
    purpose: str,
    otp: str,
) -> AuthOtpChallenge:
    challenge = db.get(AuthOtpChallenge, challenge_id)
    now = datetime.now(timezone.utc)
    if (
        challenge is None
        or challenge.purpose != purpose
        or challenge.consumed_at is not None
        or _utc_datetime(challenge.expires_at) <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP challenge is invalid or expired. Request another code.",
        )
    if challenge.failed_attempts >= 5:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many incorrect OTP attempts. Request another code.",
        )

    if not verify_msg91_otp(challenge.mobile, otp):
        challenge.failed_attempts += 1
        if challenge.failed_attempts >= 5:
            challenge.consumed_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP is incorrect or expired.",
        )
    challenge.consumed_at = now
    db.commit()
    return challenge


@app.post("/api/v1/auth/login", response_model=OtpChallengeResponse, status_code=202)
def admin_login(
    payload: AdminLogin,
    db: Session = Depends(get_db),
):
    user = authenticate_admin(payload.email, payload.password, db)
    mobile = os.getenv("LOKSETU_ADMIN_MOBILE", "").strip()
    if len(mobile) != 10 or not mobile.isdigit() or mobile[0] not in "6789":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Configure the administrator's 10-digit mobile number with setup_admin.py.",
        )
    challenge = _start_otp_challenge(
        db, purpose="admin_login", subject=user.email, mobile=mobile
    )
    return OtpChallengeResponse(challenge_id=challenge.id)


@app.post("/api/v1/auth/login/verify-otp", response_model=AdminSession)
def admin_login_verify_otp(
    payload: OtpVerificationRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    challenge = _verify_otp_challenge(
        db,
        challenge_id=payload.challenge_id,
        purpose="admin_login",
        otp=payload.otp,
    )
    user = db.get(AdminUser, challenge.subject)
    if user is None or not user.is_active or user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access is not available.",
        )
    issue_admin_session(response, user)
    return AdminSession(email=user.email, role=user.role)


@app.post("/api/v1/auth/otp/resend", response_model=OtpChallengeResponse)
def resend_otp(
    payload: OtpResendRequest,
    db: Session = Depends(get_db),
):
    previous = db.get(AuthOtpChallenge, payload.challenge_id)
    if previous is None or previous.consumed_at is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP challenge is invalid or already used.",
        )
    challenge = _start_otp_challenge(
        db,
        purpose=previous.purpose,
        subject=previous.subject,
        mobile=previous.mobile,
    )
    return OtpChallengeResponse(challenge_id=challenge.id)


@app.get("/api/v1/auth/me", response_model=AdminSession)
def admin_session(user: AdminUser = Depends(require_admin)):
    return AdminSession(email=user.email, role=user.role)


@app.post("/api/v1/auth/logout", status_code=status.HTTP_204_NO_CONTENT)
def admin_logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/", httponly=True, samesite="strict")


@app.post("/api/v1/auth/citizens/register", response_model=CitizenSession, status_code=201)
def register_citizen(
    payload: CitizenRegistration,
    db: Session = Depends(get_db),
):
    ensure_msg91_configured()
    email = payload.email.strip().casefold() if payload.email and payload.email.strip() else None
    if db.scalar(select(CitizenAccount).where(CitizenAccount.mobile == payload.mobile)):
        raise HTTPException(status_code=409, detail="An account already uses this mobile number.")
    if email and db.scalar(select(CitizenAccount).where(CitizenAccount.email == email)):
        raise HTTPException(status_code=409, detail="An account already uses this email address.")
    account = CitizenAccount(
        full_name=payload.full_name.strip(),
        mobile=payload.mobile,
        email=email,
        password_hash=password_hash.hash(payload.password),
        preferred_language=payload.preferred_language,
        state=payload.state.strip(),
        district=payload.district.strip() if payload.district and payload.district.strip() else None,
        is_verified=False,
    )
    db.add(account)
    db.commit()
    db.refresh(account)
    challenge = _start_otp_challenge(
        db,
        purpose="citizen_mobile",
        subject=str(account.id),
        mobile=account.mobile,
    )
    return CitizenSession(
        full_name=account.full_name,
        mobile=account.mobile,
        preferred_language=account.preferred_language,
        state=account.state,
        district=account.district,
        verification_status="pending_otp",
        challenge_id=challenge.id,
    )


@app.post("/api/v1/auth/citizens/login", response_model=CitizenSession)
def citizen_login(
    payload: CitizenLogin,
    response: Response,
    db: Session = Depends(get_db),
):
    account = db.scalar(select(CitizenAccount).where(CitizenAccount.mobile == payload.mobile))
    if (
        account is None
        or not password_hash.verify(payload.password, account.password_hash)
    ):
        raise HTTPException(status_code=401, detail="Invalid mobile number or password.")
    if not account.is_verified:
        challenge = _start_otp_challenge(
            db,
            purpose="citizen_mobile",
            subject=str(account.id),
            mobile=account.mobile,
        )
        response.status_code = status.HTTP_202_ACCEPTED
        return CitizenSession(
            full_name=account.full_name,
            mobile=account.mobile,
            preferred_language=account.preferred_language,
            state=account.state,
            district=account.district,
            verification_status="pending_otp",
            challenge_id=challenge.id,
        )
    issue_citizen_session(response, account)
    return CitizenSession(
        full_name=account.full_name,
        mobile=account.mobile,
        preferred_language=account.preferred_language,
        state=account.state,
        district=account.district,
        verification_status="verified" if account.is_verified else "pending_otp",
    )


@app.post("/api/v1/auth/citizens/verify-otp", response_model=CitizenSession)
def citizen_verify_otp(
    payload: OtpVerificationRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    challenge = _verify_otp_challenge(
        db,
        challenge_id=payload.challenge_id,
        purpose="citizen_mobile",
        otp=payload.otp,
    )
    account = db.get(CitizenAccount, int(challenge.subject))
    if account is None or account.mobile != challenge.mobile:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Citizen account is not available.",
        )
    account.is_verified = True
    db.commit()
    issue_citizen_session(response, account)
    return CitizenSession(
        full_name=account.full_name,
        mobile=account.mobile,
        preferred_language=account.preferred_language,
        state=account.state,
        district=account.district,
        verification_status="verified",
    )


@app.get("/api/v1/auth/citizens/me", response_model=CitizenSession)
def citizen_session(account: CitizenAccount = Depends(require_citizen)):
    return CitizenSession(
        full_name=account.full_name,
        mobile=account.mobile,
        preferred_language=account.preferred_language,
        state=account.state,
        district=account.district,
        verification_status="verified" if account.is_verified else "pending_otp",
    )


@app.post("/api/v1/auth/citizens/logout", status_code=status.HTTP_204_NO_CONTENT)
def citizen_logout(response: Response):
    response.delete_cookie(
        CITIZEN_COOKIE_NAME, path="/", httponly=True, samesite="strict"
    )


@app.get("/api/v1/health")
def health():
    return {
        "status": "healthy",
        "service": "jan-kalyan-ai-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/v1/system/status")
def system_status():
    return {
        "status": "operational",
        "environment": "research-prototype",
        "modules": {
            "grievance_preview": "working",
            "analytics": "database_backed_grievances",
            "notifications": "not_configured",
            "consent_privacy": "not_configured",
            "audit_security": "analytics_access_events",
            "administration": "environment_bootstrapped_admin",
            "scholarship_assistant": "indicative_frontend_directory",
            "document_verification": "not_configured",
            "government_integrations": "pending_authorization",
            "persistent_database": "configured",
            "authentication_and_rbac": "administrator_role_only",
        },
    }


@app.post("/api/v1/grievances/preview", response_model=GrievancePreview)
def preview_grievance(payload: GrievanceRequest):
    text = payload.message.lower()
    rules = (
        (
            ("বৃত্তি", "scholarship", "छात्रवृत्ति", "वृत्ति", "stipend"),
            "Scholarship payment",
            "Department of Higher Education / Scholarship Authority",
        ),
        (
            ("road", "রাস্তা", "सड़क", "pothole", "gaddha"),
            "Roads and infrastructure",
            "Public Works / Municipal Engineering Department",
        ),
        (
            ("water", "পানি", "जल", "jal"),
            "Water supply",
            "Water Supply and Sewerage Board",
        ),
        (
            ("ration", "rationcard", "রেশন", "राशन"),
            "Food and ration services",
            "Food and Civil Supplies Department",
        ),
    )

    category = "General public service"
    department = "District Administration"
    for keywords, matched_category, matched_department in rules:
        if any(keyword in text for keyword in keywords):
            category = matched_category
            department = matched_department
            break
    language_name = {"bn": "Bengali", "hi": "Hindi", "en": "English"}[payload.language]
    district_text = f" in {payload.district}" if payload.district else ""
    return GrievancePreview(
        reference_id=f"LK-{uuid4().hex[:10].upper()}",
        category=category,
        suggested_department=department,
        explanation=(
            f"Deterministic {language_name} preview{district_text}. "
            f"The content appears to concern {category.lower()}. "
            "Final registration and official routing require authorized human review."
        ),
        status="PREVIEW_ONLY",
    )


@app.post("/api/v1/grievances", response_model=GrievanceRecord)
def create_grievance(payload: GrievanceCreate, db: Session = Depends(get_db)):
    preview = preview_grievance(payload)
    record = Grievance(
        reference_id=f"LK-{uuid4().hex[:10].upper()}",
        message=payload.message,
        language=payload.language,
        district=payload.district,
        category=payload.category or preview.category,
        suggested_department=preview.suggested_department,
        status="SUBMITTED",
        created_at=datetime.now(timezone.utc),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return _record_response(record)


@app.get("/api/v1/grievances")
def list_grievances(
    _user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    records = db.scalars(select(Grievance).order_by(Grievance.created_at.desc())).all()
    return [_record_response(record) for record in records]


@app.get("/api/v1/tracking/{reference_id}")
def track_grievance(reference_id: str, db: Session = Depends(get_db)):
    record = db.get(Grievance, reference_id.upper())
    if record is None:
        return {"found": False}
    created_at = _record_response(record).created_at
    timeline = [
        {
            "status": "SUBMITTED",
            "timestamp": created_at,
            "description": "Submitted in Jan Kalyan AI prototype",
        }
    ]
    events = db.scalars(
        select(GrievanceStatusEvent)
        .where(GrievanceStatusEvent.reference_id == record.reference_id)
        .order_by(GrievanceStatusEvent.changed_at, GrievanceStatusEvent.id)
    ).all()
    for event in events:
        timeline.append(
            {
                "status": event.status,
                "timestamp": event.changed_at,
                "description": f"Status updated by an authorized administrator to {event.status.replace('_', ' ').lower()}",
            }
        )
    return {
        "found": True,
        "record": {
            "reference_id": record.reference_id,
            "category": record.category,
            "status": record.status,
            "created_at": created_at,
        },
        "timeline": timeline,
    }


@app.post("/api/v1/grievances/{reference_id}/status")
def update_grievance_status(
    reference_id: str,
    payload: GrievanceStatusUpdate,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    record = db.get(Grievance, reference_id.upper())
    if record is None:
        raise HTTPException(status_code=404, detail="Grievance not found.")
    if record.status == payload.status:
        return {"reference_id": record.reference_id, "status": record.status}
    previous_status = record.status
    if payload.status == "RESOLVED":
        record.resolved_at = datetime.now(timezone.utc)
    else:
        record.resolved_at = None
    record.status = payload.status
    db.add(
        GrievanceStatusEvent(
            reference_id=record.reference_id,
            previous_status=previous_status,
            status=record.status,
            changed_by=user.email,
        )
    )
    db.commit()
    _audit(
        db,
        user,
        "grievance_status_updated",
        {"reference_id": record.reference_id, "status": record.status},
    )
    return {"reference_id": record.reference_id, "status": record.status}


@app.post("/api/v1/schemes/check")
def check_schemes(payload: SchemeCheckRequest):
    state = payload.state.strip().lower()
    matches: list[dict] = []
    if payload.occupation == "farmer":
        matches.append({
            "name": "PM-KISAN",
            "level": "Central",
            "category": "Agriculture",
            "description": "Income support scheme for eligible farmer families.",
            "potential_relevance": (
                "Potentially relevant because you selected farmer as an occupation. "
                "Landholding, farmer-family status and statutory exclusions must be checked on the official portal."
            ),
            "documents": ["Identity proof", "Bank account details", "Land records where required"],
            "official_url": "https://pmkisan.gov.in/",
            "last_verified": "2026-12-09",
        })
    if state in {"west bengal", "wb"}:
        if payload.gender == "female" and payload.occupation == "student" and payload.age <= 18:
            matches.append({
                "name": "Kanyashree",
                "level": "State",
                "category": "Education and women welfare",
                "description": "West Bengal scheme supporting eligible girls in education.",
                "potential_relevance": (
                    "Potentially relevant because you selected West Bengal, female and student. "
                    "Age, enrollment and class-level conditions vary and require official verification."
                ),
                "documents": ["Identity or institutional proof", "Academic enrollment record", "Required state application documents"],
                "official_url": "https://wbkanyashree.gov.in/",
                "last_verified": "2026-12-09",
            })
        if payload.gender == "female" and payload.age >= 25:
            matches.append({
                "name": "Lakshmir Bhandar",
                "level": "State",
                "category": "Financial assistance",
                "description": "West Bengal financial assistance scheme for eligible women.",
                "potential_relevance": (
                    "Potentially relevant because you selected West Bengal and female. "
                    "Age, residence and exclusion rules must be checked on the official portal."
                ),
                "documents": ["Identity proof", "Residence proof", "Bank account details", "Caste or category proof where applicable"],
                "official_url": "https://socialsecurity.wb.gov.in/",
                "last_verified": "2026-12-09",
            })
        matches.append({
            "name": "Swasthya Sathi",
            "level": "State",
            "category": "Healthcare",
            "description": "West Bengal government health coverage for eligible beneficiary families.",
            "potential_relevance": (
                "Potentially relevant as a West Bengal resident. "
                "Family eligibility and coverage rules require official verification."
            ),
            "documents": ["Identity and residence information", "Family or ration-related records where applicable"],
            "official_url": "https://swasthyasathi.gov.in/",
            "last_verified": "2026-12-09",
        })
    return {
        "disclaimer": (
            "This is a preliminary relevance check, not an official eligibility determination. "
            "The government department controls final eligibility and approval."
        ),
        "matches": matches,
        "count": len(matches),
    }


def _analytics_snapshot(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = None,
    district: str | None = None,
    category: str | None = None,
    language: str | None = None,
) -> dict:
    if start_date is not None and end_date is not None and start_date > end_date:
        raise HTTPException(status_code=422, detail="start_date must be on or before end_date")

    records = db.scalars(select(Grievance)).all()
    if start_date is not None:
        records = [
            record for record in records
            if _as_utc(record.created_at).date() >= start_date
        ]
    if end_date is not None:
        records = [
            record for record in records
            if _as_utc(record.created_at).date() <= end_date
        ]
    if department:
        records = [
            record for record in records
            if record.suggested_department.casefold() == department.casefold()
        ]
    if district:
        records = [
            record for record in records
            if (record.district or "").casefold() == district.casefold()
        ]
    if category:
        records = [
            record for record in records
            if record.category.casefold() == category.casefold()
        ]
    if language:
        records = [record for record in records if record.language == language]

    def safe_groups(values: list[str]) -> list[dict]:
        counts = Counter(values)
        visible = [
            {"label": label, "count": count}
            for label, count in sorted(counts.items())
            if count >= ANALYTICS_PRIVACY_THRESHOLD
        ]
        if any(count < ANALYTICS_PRIVACY_THRESHOLD for count in counts.values()):
            visible.append({"label": "Withheld (small groups)", "count": None})
        return visible

    def safe_total(value: int) -> int | None:
        return value if value == 0 or value >= ANALYTICS_PRIVACY_THRESHOLD else None

    latest = max(
        (_as_utc(record.created_at) for record in records),
        default=None,
    )
    resolved = [record for record in records if record.resolved_at is not None]
    pending = [record for record in records if record.status != "RESOLVED"]
    resolution_durations = [
        (_as_utc(record.resolved_at) - _as_utc(record.created_at)).total_seconds() / 3600
        for record in resolved
    ]
    category_month_counts = Counter(
        (_as_utc(record.created_at).strftime("%Y-%m"), record.category)
        for record in records
    )
    resolution_month_counts = Counter(
        (_as_utc(record.resolved_at).strftime("%Y-%m"))
        for record in resolved
    )
    category_trends = [
        {"period": period, "category": label, "count": count}
        for (period, label), count in sorted(category_month_counts.items())
        if count >= ANALYTICS_PRIVACY_THRESHOLD
    ]
    resolution_trends = [
        {"period": period, "count": count}
        for period, count in sorted(resolution_month_counts.items())
        if count >= ANALYTICS_PRIVACY_THRESHOLD
    ]
    languages = {"bn": "Bengali", "hi": "Hindi", "en": "English"}
    return {
        "source": "persistent_grievance_records",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "freshest_record_at": latest.isoformat() if latest else None,
        "reporting_period": {
            "start_date": start_date.isoformat() if start_date else None,
            "end_date": end_date.isoformat() if end_date else None,
        },
        "filters": {
            "department": department,
            "district": district,
            "category": category,
            "language": language,
        },
        "privacy_threshold": ANALYTICS_PRIVACY_THRESHOLD,
        "total_grievances": safe_total(len(records)),
        "pending_grievances": safe_total(len(pending)),
        "resolved_grievances": safe_total(len(resolved)),
        "resolution_rate": (
            round(len(resolved) / len(records) * 100, 1)
            if len(records) >= ANALYTICS_PRIVACY_THRESHOLD
            and len(resolved) >= ANALYTICS_PRIVACY_THRESHOLD
            else None
        ),
        "median_resolution_hours": (
            round(median(resolution_durations), 1)
            if len(resolution_durations) >= ANALYTICS_PRIVACY_THRESHOLD
            else None
        ),
        "sla_compliance_rate": None,
        "sla_compliance_message": "SLA rules and due dates are not configured.",
        "grievance_categories": safe_groups([record.category for record in records]),
        "category_trends": category_trends,
        "departments": safe_groups([record.suggested_department for record in records]),
        "application_statuses": [],
        "scholarship_trends": [],
        "document_outcomes": [],
        "languages": safe_groups([languages[record.language] for record in records]),
        "districts": safe_groups([record.district for record in records if record.district]),
        "resolution_trends": resolution_trends,
        "filter_options": {
            "departments": [
                group["label"]
                for group in safe_groups([record.suggested_department for record in records])
                if group["count"] is not None
            ],
            "districts": [
                group["label"]
                for group in safe_groups([record.district for record in records if record.district])
                if group["count"] is not None
            ],
            "categories": [
                group["label"]
                for group in safe_groups([record.category for record in records])
                if group["count"] is not None
            ],
            "languages": [
                group["label"]
                for group in safe_groups([languages[record.language] for record in records])
                if group["count"] is not None
            ],
        },
        "unavailable_sections": {
            "applications": "No application records are stored.",
            "scholarships": "No scholarship application records are stored.",
            "documents": "No document verification records are stored.",
            "resolution_trends": "Resolution duration and SLA rules are not configured.",
            "forecasts": "Historical coverage is not yet sufficient for a validated forecast.",
            "district_map": "Verified district boundary data is not configured.",
        },
    }


def _as_utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def _filtered_records(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = None,
    district: str | None = None,
    category: str | None = None,
    language: str | None = None,
) -> list[Grievance]:
    if start_date is not None and end_date is not None and start_date > end_date:
        raise HTTPException(status_code=422, detail="start_date must be on or before end_date")
    records = db.scalars(select(Grievance)).all()
    return [
        record for record in records
        if (start_date is None or _as_utc(record.created_at).date() >= start_date)
        and (end_date is None or _as_utc(record.created_at).date() <= end_date)
        and (department is None or record.suggested_department.casefold() == department.casefold())
        and (district is None or (record.district or "").casefold() == district.casefold())
        and (category is None or record.category.casefold() == category.casefold())
        and (language is None or record.language == language)
    ]


@app.get("/api/v1/analytics/overview")
def analytics_overview(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=120),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    language: Literal["bn", "hi", "en"] | None = None,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    snapshot = _analytics_snapshot(db, start_date, end_date, department, district, category, language)
    _audit(db, user, "analytics_overview")
    return snapshot


@app.get("/api/v1/analytics/grievances")
def analytics_grievances(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=120),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    language: Literal["bn", "hi", "en"] | None = None,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data = _analytics_snapshot(db, start_date, end_date, department, district, category, language)
    _audit(db, user, "analytics_grievances")
    return {
        key: data[key]
        for key in (
            "total_grievances",
            "grievance_categories",
            "category_trends",
            "application_statuses",
        )
    } | {
        "generated_at": data["generated_at"],
        "privacy_threshold": data["privacy_threshold"],
        "filters": data["filters"],
    }


@app.get("/api/v1/analytics/departments")
def analytics_departments(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=120),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    language: Literal["bn", "hi", "en"] | None = None,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data = _analytics_snapshot(db, start_date, end_date, department, district, category, language)
    _audit(db, user, "analytics_departments")
    return {
        "departments": data["departments"],
        "generated_at": data["generated_at"],
        "filters": data["filters"],
    }


@app.get("/api/v1/analytics/applications")
def analytics_applications(
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    _audit(db, user, "analytics_applications_unavailable")
    return {"application_statuses": [], "message": "No application records are stored."}


@app.get("/api/v1/analytics/scholarships")
def analytics_scholarships(
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    _audit(db, user, "analytics_scholarships_unavailable")
    return {"scholarship_trends": [], "message": "No scholarship application records are stored."}


@app.get("/api/v1/analytics/documents")
def analytics_documents(
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    _audit(db, user, "analytics_documents_unavailable")
    return {"document_outcomes": [], "message": "No document verification records are stored."}


@app.get("/api/v1/analytics/languages")
def analytics_languages(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=120),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data = _analytics_snapshot(db, start_date, end_date, department, district, category)
    _audit(db, user, "analytics_languages")
    return {
        "languages": data["languages"],
        "generated_at": data["generated_at"],
        "filters": data["filters"],
    }


@app.get("/api/v1/analytics/districts")
def analytics_districts(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=120),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    language: Literal["bn", "hi", "en"] | None = None,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data = _analytics_snapshot(db, start_date, end_date, department, district, category, language)
    _audit(db, user, "analytics_districts")
    return {
        "districts": data["districts"],
        "map_available": False,
        "message": data["unavailable_sections"]["district_map"],
        "generated_at": data["generated_at"],
        "filters": data["filters"],
    }


def _forecast_result(records: list[Grievance], days: int, metric: str) -> dict:
    today = datetime.now(timezone.utc).date()
    first_day = min((_as_utc(record.created_at).date() for record in records), default=today)
    weeks = max(0, (today - first_day).days // 7)
    if len(records) < ANALYTICS_PRIVACY_THRESHOLD or weeks < 8:
        return {
            "available": False,
            "reason": "Insufficient historical data; at least eight weeks and five records are required.",
            "model": None,
            "model_version": None,
            "data_coverage_weeks": weeks,
            "historical_records": len(records),
            "forecast_horizon_days": days,
            "metric": metric,
            "history": [],
            "forecast": [],
            "uncertainty_method": None,
            "evaluation_metrics": None,
        }
    weekly_counts = Counter(
        (_as_utc(record.created_at).date() - first_day).days // 7
        for record in records
    )
    observed = [weekly_counts.get(index, 0) for index in range(weeks + 1)]
    holdout_weeks = min(2, max(1, len(observed) // 4))
    training = observed[:-holdout_weeks]
    validation = observed[-holdout_weeks:]
    validation_model = ExponentialSmoothing(
        training,
        initialization_method="estimated",
    ).fit(optimized=True)
    validation_forecast = list(validation_model.forecast(holdout_weeks))
    errors = [actual - predicted for actual, predicted in zip(validation, validation_forecast)]
    absolute_errors = [abs(error) for error in errors]
    mae = mean(absolute_errors)
    rmse = sqrt(mean([error * error for error in errors]))
    mape = (
        mean(abs(error / actual) * 100 for error, actual in zip(errors, validation))
        if all(actual > 0 for actual in validation)
        else None
    )
    fitted_model = ExponentialSmoothing(
        observed,
        initialization_method="estimated",
    ).fit(optimized=True)
    weekly_forecast = list(fitted_model.forecast(ceil(days / 7)))
    recent = observed[-8:]
    history = [
        {"period": f"Week -{len(recent) - index}", "count": count}
        for index, count in enumerate(recent)
    ]
    forecast = [
        {
            "period": (today + timedelta(days=offset)).isoformat(),
            "expected_per_day": round(max(0, weekly_forecast[(offset - 1) // 7]) / 7, 2),
            "lower_bound": round(
                max(0, weekly_forecast[(offset - 1) // 7] - rmse) / 7, 2
            ),
            "upper_bound": round(
                max(0, weekly_forecast[(offset - 1) // 7] + rmse) / 7, 2
            ),
        }
        for offset in range(1, days + 1)
    ]
    return {
        "available": True,
        "reason": None,
        "model": "Statsmodels simple exponential smoothing baseline",
        "model_version": statsmodels.__version__,
        "data_coverage_weeks": weeks,
        "historical_records": len(records),
        "forecast_horizon_days": days,
        "metric": metric,
        "history": history,
        "forecast": forecast,
        "uncertainty_method": "Approximate range using rolling holdout RMSE; not a calibrated confidence interval.",
        "evaluation_metrics": {
            "mae": round(mae, 2),
            "rmse": round(rmse, 2),
            "mape": round(mape, 2) if mape is not None else None,
        },
        "historical_period": {
            "start_date": first_day.isoformat(),
            "end_date": today.isoformat(),
        },
        "limitations": (
            "Exploratory, aggregate-level baseline. Evaluation uses the latest "
            f"{holdout_weeks} observed weeks; forecast ranges are not calibrated and "
            "must not drive operational decisions without further validation."
        ),
    }


@app.post("/api/v1/analytics/forecasts/run")
def run_forecast(
    payload: ForecastRequest,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    records = _filtered_records(
        db,
        start_date=payload.start_date,
        end_date=payload.end_date,
        department=payload.department,
        category=payload.category,
        language=payload.language,
    )
    if payload.metric == "pending":
        records = [record for record in records if record.status != "RESOLVED"]
    result = _forecast_result(records, payload.days, payload.metric)
    result["filters"] = {
        "department": payload.department,
        "category": payload.category,
        "metric": payload.metric,
    }
    run = ForecastRun(
        id=str(uuid4()),
        created_by=user.email,
        category=payload.category,
        horizon_days=payload.days,
        model_version=result["model"],
        status="available" if result["available"] else "insufficient_data",
        data_coverage_weeks=result["data_coverage_weeks"],
        result_json=json.dumps(result),
    )
    db.add(run)
    db.commit()
    _audit(db, user, "forecast_run", {"id": run.id, "status": run.status})
    return {"id": run.id, **result}


@app.get("/api/v1/analytics/forecasts")
def analytics_forecasts(
    category: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=50, ge=1, le=200),
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = select(ForecastRun).order_by(ForecastRun.created_at.desc()).limit(limit)
    if category:
        query = query.where(ForecastRun.category == category)
    rows = db.scalars(query).all()
    _audit(db, user, "forecast_history_listed", {"returned_count": len(rows)})
    return [
        {
            "id": run.id,
            "category": run.category,
            "horizon_days": run.horizon_days,
            "status": run.status,
            "data_coverage_weeks": run.data_coverage_weeks,
            "created_at": _as_utc(run.created_at).isoformat(),
            "result": json.loads(run.result_json),
        }
        for run in rows
    ]


@app.get("/api/v1/analytics/root-causes")
def analytics_root_causes(
    limit: int = Query(default=50, ge=1, le=200),
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(RootCauseFinding).order_by(RootCauseFinding.created_at.desc()).limit(limit)
    ).all()
    _audit(db, user, "root_cause_findings_listed", {"returned_count": len(rows)})
    findings = [
        {
            "id": row.id,
            "category": row.category,
            "evidence_count": row.evidence_count,
            "finding": row.finding,
            "limitation": row.limitation,
            "district": row.district,
            "created_at": _as_utc(row.created_at).isoformat(),
        }
        for row in rows
    ]
    return {
        "findings": findings,
        "available": bool(findings),
        "message": None if findings else "No analysis has been run or reportable evidence is unavailable.",
        "privacy_threshold": ANALYTICS_PRIVACY_THRESHOLD,
    }


@app.post("/api/v1/analytics/root-causes/analyze")
def analyze_root_causes(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=160),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    language: Literal["bn", "hi", "en"] | None = None,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    records = _filtered_records(
        db, start_date, end_date, department, district, category, language
    )
    grouped = Counter(record.category for record in records)
    findings: list[dict] = []
    for category, count in sorted(grouped.items()):
        if count < ANALYTICS_PRIVACY_THRESHOLD:
            continue
        finding = RootCauseFinding(
            id=str(uuid4()),
            created_by=user.email,
            category=category,
            evidence_count=count,
            finding="Repeated reports are present in this category.",
            limitation="This is a volume pattern, not evidence of a cause.",
            district=district,
        )
        db.add(finding)
        findings.append(
            {
                "id": finding.id,
                "category": finding.category,
                "evidence_count": finding.evidence_count,
                "finding": finding.finding,
                "limitation": finding.limitation,
                "district": finding.district,
            }
        )
    db.commit()
    _audit(db, user, "root_cause_analysis", {"finding_count": len(findings)})
    return {
        "findings": findings,
        "available": bool(findings),
        "message": None if findings else "Insufficient reportable evidence for pattern analysis.",
        "privacy_threshold": ANALYTICS_PRIVACY_THRESHOLD,
    }


@app.get("/api/v1/analytics/recommendations")
def analytics_recommendations(
    limit: int = Query(default=50, ge=1, le=200),
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(Recommendation).order_by(Recommendation.created_at.desc()).limit(limit)
    ).all()
    _audit(db, user, "recommendations_listed", {"returned_count": len(rows)})
    return {
        "recommendations": [
            {
                "id": row.id,
                "title": row.title,
                "finding": row.finding,
                "suggested_action": row.suggested_action,
                "evidence_count": row.evidence_count,
                "status": row.status,
                "review_note": row.review_note,
                "created_at": _as_utc(row.created_at).isoformat(),
            }
            for row in rows
        ],
        "message": "Recommendations require evidence-backed findings and human review.",
    }


@app.post("/api/v1/analytics/recommendations/generate")
def generate_recommendations(
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    counts = Counter(
        record.category
        for record in db.scalars(select(Grievance)).all()
    )
    created = 0
    for category, count in counts.items():
        if count < ANALYTICS_PRIVACY_THRESHOLD:
            continue
        title = f"Review recurring {category} reports"
        existing = db.scalar(
            select(Recommendation).where(Recommendation.title == title)
        )
        if existing is not None:
            continue
        db.add(
            Recommendation(
                id=str(uuid4()),
                title=title,
                finding=f"{count} reportable records share the {category} category.",
                suggested_action=(
                    "Review service and maintenance records with the responsible department; "
                    "the category pattern does not establish a cause."
                ),
                evidence_count=count,
                status="pending_review",
            )
        )
        created += 1
    db.commit()
    _audit(db, user, "recommendations_generated", {"created_count": created})
    return {"created_count": created}


@app.post("/api/v1/analytics/recommendations/{recommendation_id}/review")
def review_recommendation(
    recommendation_id: str,
    payload: RecommendationReview,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    recommendation = db.get(Recommendation, recommendation_id)
    if recommendation is None:
        raise HTTPException(status_code=404, detail="Recommendation not found.")
    if recommendation.status != "pending_review":
        raise HTTPException(status_code=409, detail="Recommendation has already been reviewed.")
    if payload.decision == "modified":
        if payload.modified_action is None:
            raise HTTPException(
                status_code=422,
                detail="modified_action is required when modifying a recommendation.",
            )
        recommendation.suggested_action = payload.modified_action.strip()
    recommendation.status = payload.decision
    recommendation.reviewer_email = user.email
    recommendation.review_note = payload.note
    db.commit()
    _audit(db, user, "recommendation_review", {"id": recommendation_id, "decision": payload.decision})
    return {"id": recommendation_id, "status": recommendation.status}


@app.get("/api/v1/analytics/benchmarks")
def analytics_benchmarks(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=160),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    language: Literal["bn", "hi", "en"] | None = None,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    records = _filtered_records(
        db, start_date, end_date, department, district, category, language
    )
    counts = Counter(record.suggested_department for record in records)
    district_counts = Counter(record.district for record in records if record.district)
    resolved_by_department: dict[str, list[Grievance]] = {}
    resolved_by_district: dict[str, list[Grievance]] = {}
    for record in records:
        if record.resolved_at is not None:
            resolved_by_department.setdefault(record.suggested_department, []).append(record)
            if record.district:
                resolved_by_district.setdefault(record.district, []).append(record)
    benchmark_rows = []
    for name in sorted(counts):
        resolved_records = resolved_by_department.get(name, [])
        if len(resolved_records) < ANALYTICS_PRIVACY_THRESHOLD:
            continue
        durations = [
            (_as_utc(record.resolved_at) - _as_utc(record.created_at)).total_seconds() / 3600
            for record in resolved_records
        ]
        benchmark_rows.append({
            "department": name,
            "resolved_cases": len(resolved_records),
            "median_resolution_hours": round(median(durations), 1),
            "average_resolution_hours": round(mean(durations), 1),
        })
    district_benchmarks = []
    for name in sorted(district_counts):
        resolved_records = resolved_by_district.get(name, [])
        if len(resolved_records) < ANALYTICS_PRIVACY_THRESHOLD:
            continue
        durations = [
            (_as_utc(record.resolved_at) - _as_utc(record.created_at)).total_seconds() / 3600
            for record in resolved_records
        ]
        district_benchmarks.append({
            "district": name,
            "resolved_cases": len(resolved_records),
            "median_resolution_hours": round(median(durations), 1),
            "average_resolution_hours": round(mean(durations), 1),
        })
    selected_ids = {record.reference_id for record in records}
    status_events = (
        db.scalars(
            select(GrievanceStatusEvent).where(
                GrievanceStatusEvent.reference_id.in_(selected_ids)
            )
        ).all()
        if selected_ids
        else []
    )
    ever_resolved_ids = {
        event.reference_id for event in status_events if event.status == "RESOLVED"
    } | {record.reference_id for record in records if record.resolved_at is not None}
    reopened_ids = {
        event.reference_id
        for event in status_events
        if event.previous_status == "RESOLVED" and event.status != "RESOLVED"
    }
    reopened_count = len(reopened_ids & selected_ids)
    resolved_count = len(ever_resolved_ids)
    reopen_rate = (
        round(reopened_count / resolved_count * 100, 1)
        if resolved_count >= ANALYTICS_PRIVACY_THRESHOLD
        and reopened_count >= ANALYTICS_PRIVACY_THRESHOLD
        else None
    )
    _audit(db, user, "analytics_benchmarks")
    return {
        "department_workload": [
            {"department": name, "grievance_count": count}
            for name, count in sorted(counts.items())
            if count >= ANALYTICS_PRIVACY_THRESHOLD
        ],
        "department_resolution_metrics": benchmark_rows,
        "district_workload": [
            {"district": name, "grievance_count": count}
            for name, count in sorted(district_counts.items())
            if count >= ANALYTICS_PRIVACY_THRESHOLD
        ],
        "district_resolution_metrics": district_benchmarks,
        "reopening_rate": reopen_rate,
        "sla_compliance_rate": None,
        "resolution_metrics_available": bool(benchmark_rows),
        "message": (
            "Comparisons use reportable stored records only. Case mix, staffing and SLA "
            "definitions are unavailable, so no performance ranking is produced."
        ),
        "privacy_threshold": ANALYTICS_PRIVACY_THRESHOLD,
    }


@app.post("/api/v1/analytics/copilot/query")
def analytics_copilot_query(
    payload: CopilotQuery,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    question = payload.question.casefold()
    unavailable_metrics = (
        "scholarship",
        "application",
        "verification",
        "sla",
        "reopen",
        "staff",
        "capacity",
    )
    if any(term in question for term in unavailable_metrics):
        raise HTTPException(
            status_code=422,
            detail="That metric is not available from the configured records.",
        )
    intents = {
        "districts": ("district", "জেলা", "जिला"),
        "departments": ("department", "দপ্তর", "विभाग"),
        "categories": ("category", "ধরন", "श्रेणी"),
        "languages": ("language", "ভাষা", "भाषा"),
    }
    intent = next(
        (
            key for key, words in intents.items()
            if any(word in question for word in words)
        ),
        None,
    )
    if intent is None:
        raise HTTPException(
            status_code=422,
            detail="Supported questions must ask about district, department, category, or language aggregates.",
        )
    key_map = {
        "districts": "districts",
        "departments": "departments",
        "categories": "grievance_categories",
        "languages": "languages",
    }
    field_map = {
        "districts": "district",
        "departments": "suggested_department",
        "categories": "category",
        "languages": "language",
    }
    language_names = {"bn": "Bengali", "hi": "Hindi", "en": "English"}
    today = datetime.now(timezone.utc).date()
    start_date = None
    end_date = None
    if any(term in question for term in ("this month", "এই মাসে", "इस महीने")):
        start_date = today.replace(day=1)
        end_date = today
    elif any(term in question for term in ("last month", "গত মাসে", "पिछले महीने")):
        month_end = today.replace(day=1) - timedelta(days=1)
        start_date = month_end.replace(day=1)
        end_date = month_end

    requested_language = next(
        (
            code
            for code, terms in {
                "bn": ("bengali", "বাংলা", "बंगाली"),
                "hi": ("hindi", "हिन्दी", "हिंदी"),
                "en": ("english", "ইংরেজি", "अंग्रेज़ी"),
            }.items()
            if any(term in question for term in terms)
        ),
        None,
    )
    pending_requested = any(
        word in question
        for word in ("pending", "unresolved", "লম্বিত", "মুলতুবি", "लंबित", "अपूर्ण")
    )
    median_requested = any(term in question for term in ("median", "মধ্যম", "माध्यिका")) and any(
        term in question for term in ("resolution time", "resolve", "সময়", "समय")
    )
    if median_requested:
        grouped_durations: dict[str, list[float]] = {}
        for record in _filtered_records(db, start_date, end_date, language=requested_language):
            if record.resolved_at is None:
                continue
            label = (
                record.suggested_department
                if "department" in question or "দপ্তর" in question or "विभाग" in question
                else (record.district or "")
            )
            if label:
                grouped_durations.setdefault(label, []).append(
                    (_as_utc(record.resolved_at) - _as_utc(record.created_at)).total_seconds() / 3600
                )
        result = [
            {"label": label, "count": round(median(durations), 1)}
            for label, durations in grouped_durations.items()
            if len(durations) >= ANALYTICS_PRIVACY_THRESHOLD
        ]
        result.sort(key=lambda item: (-item["count"], item["label"]))
        if any(len(durations) < ANALYTICS_PRIVACY_THRESHOLD for durations in grouped_durations.values()):
            result.append({"label": "Withheld (small groups)", "count": None})
        intent = "median_resolution_hours"
        metric = "median_resolution_hours"
    else:
        rows = _filtered_records(db, start_date, end_date, language=requested_language)
        if pending_requested:
            rows = [record for record in rows if record.status != "RESOLVED"]
        language_complaints = requested_language is not None and any(
            term in question
            for term in ("complaint", "grievance", "অভিযোগ", "शिकायत")
        )
        if language_complaints:
            intent = "categories"
        values = [
            (
                language_names[record.language]
                if intent == "languages"
                else getattr(record, field_map[intent])
            )
            for record in rows
        ]
        counts = Counter(value for value in values if value)
        result = [
            {"label": label, "count": count}
            for label, count in sorted(counts.items(), key=lambda item: (-item[1], item[0]))
            if count >= ANALYTICS_PRIVACY_THRESHOLD
        ]
        if any(count < ANALYTICS_PRIVACY_THRESHOLD for count in counts.values()):
            result.append({"label": "Withheld (small groups)", "count": None})
        metric = "pending" if pending_requested else "all"
    _audit(db, user, "copilot_query", {"intent": intent})
    return {
        "intent": intent,
        "metric": metric,
        "filters": {
            "period_start": start_date.isoformat() if start_date else None,
            "period_end": end_date.isoformat() if end_date else None,
            "language": requested_language,
            "status": "pending" if pending_requested else "all",
        },
        "result": result,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "persistent_grievance_records",
        "explanation": (
            "A predefined, parameterized aggregate query was used; results are thresholded "
            "and no model-generated SQL was executed."
        ),
    }


@app.post("/api/v1/analytics/reports/generate")
def generate_report(
    payload: ReportRequest,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    today = datetime.now(timezone.utc).date()
    report_start = payload.start_date
    report_end = payload.end_date
    if payload.period_type in {"weekly", "monthly"}:
        report_end = report_end or today
        if report_start is None:
            report_start = (
                report_end - timedelta(days=report_end.weekday())
                if payload.period_type == "weekly"
                else report_end.replace(day=1)
            )
    snapshot = _analytics_snapshot(
        db,
        report_start,
        report_end,
        payload.department,
        payload.district,
        payload.category,
        payload.language,
    )
    snapshot["report_metadata"] = {
        "period_type": payload.period_type,
        "generated_by": user.email,
        "source_snapshot_at": snapshot["generated_at"],
        "calculation_definitions": {
            "resolution_rate": (
                "Resolved grievance records divided by all reportable grievance records "
                "in the selected period."
            ),
            "median_resolution_hours": (
                "Median hours from grievance creation to resolution, shown only when at "
                f"least {ANALYTICS_PRIVACY_THRESHOLD} resolved records are available."
            ),
            "sla_compliance_rate": "Unavailable because SLA definitions and due dates are not configured.",
            "privacy_threshold": ANALYTICS_PRIVACY_THRESHOLD,
        },
        "limitations": snapshot["unavailable_sections"],
    }
    report_id = str(uuid4())
    row = GovernanceReport(
        id=report_id,
        created_by=user.email,
        period_start=report_start.isoformat() if report_start else None,
        period_end=report_end.isoformat() if report_end else None,
        generated_at=datetime.now(timezone.utc),
        snapshot_json=json.dumps(snapshot),
    )
    db.add(row)
    db.commit()
    _audit(db, user, "report_generated", {"id": report_id})
    return {
        "id": report_id,
        "generated_at": snapshot["generated_at"],
        "source": snapshot["source"],
        "report": snapshot,
        "formats": ["csv", "json", "xlsx", "pdf"],
    }


@app.get("/api/v1/analytics/reports")
def list_reports(
    limit: int = Query(default=50, ge=1, le=200),
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    reports = db.scalars(
        select(GovernanceReport)
        .order_by(GovernanceReport.generated_at.desc())
        .limit(limit)
    ).all()
    _audit(db, user, "reports_listed", {"returned_count": len(reports)})
    return [
        {
            "id": report.id,
            "created_by": report.created_by,
            "generated_at": _as_utc(report.generated_at).isoformat(),
            "period_start": report.period_start,
            "period_end": report.period_end,
            "period_type": (
                json.loads(report.snapshot_json)
                .get("report_metadata", {})
                .get("period_type", "custom")
            ),
        }
        for report in reports
    ]


@app.get("/api/v1/analytics/reports/{report_id}/download")
def download_report(
    report_id: str,
    format: Literal["csv", "json", "xlsx", "pdf"] = "csv",
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.get(GovernanceReport, report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found.")
    _audit(db, user, "report_downloaded", {"id": report_id, "format": format})
    if format == "json":
        return Response(
            content=report.snapshot_json,
            media_type="application/json",
            headers={"Content-Disposition": f'attachment; filename="jan-kalyan-ai-report-{report_id}.json"'},
        )
    snapshot = json.loads(report.snapshot_json)
    rows: list[list[object]] = [
        ["Generated at", snapshot["generated_at"]],
        ["Source", snapshot["source"]],
        ["Start date", snapshot["reporting_period"]["start_date"] or "All available"],
        ["End date", snapshot["reporting_period"]["end_date"] or "All available"],
        ["Department filter", snapshot["filters"]["department"] or "All"],
        ["District filter", snapshot["filters"]["district"] or "All"],
        ["Category filter", snapshot["filters"]["category"] or "All"],
        ["Language filter", snapshot["filters"]["language"] or "All"],
        ["Report period type", snapshot.get("report_metadata", {}).get("period_type", "custom")],
        ["Generated by", snapshot.get("report_metadata", {}).get("generated_by", "Unavailable")],
        ["Privacy threshold", snapshot["privacy_threshold"]],
        ["", "", ""],
        ["Metric", "Group", "Count"],
        ["Total grievances", "All", snapshot["total_grievances"] if snapshot["total_grievances"] is not None else ""],
        ["Pending grievances", "All", snapshot["pending_grievances"] if snapshot["pending_grievances"] is not None else ""],
        ["Resolved grievances", "All", snapshot["resolved_grievances"] if snapshot["resolved_grievances"] is not None else ""],
        ["Resolution rate", "Resolved / reportable total (%)", snapshot["resolution_rate"] if snapshot["resolution_rate"] is not None else ""],
        ["Median resolution time", "Hours", snapshot["median_resolution_hours"] if snapshot["median_resolution_hours"] is not None else ""],
        ["SLA compliance", "Not configured", ""],
    ]
    for metric in (
        "grievance_categories",
        "departments",
        "languages",
        "districts",
        "category_trends",
        "resolution_trends",
    ):
        for group in snapshot[metric]:
            label = (
                f'{group["period"]} · {group["category"]}'
                if metric == "category_trends"
                else group["period"]
                if metric == "resolution_trends"
                else group["label"]
            )
            rows.append([metric, label, group["count"]])

    if format == "xlsx":
        workbook = Workbook()
        worksheet = workbook.active
        worksheet.title = "Analytics"
        for row in rows:
            worksheet.append([_spreadsheet_safe(value) for value in row])
        worksheet.freeze_panes = "A13"
        worksheet.column_dimensions["A"].width = 28
        worksheet.column_dimensions["B"].width = 44
        worksheet.column_dimensions["C"].width = 18
        output = BytesIO()
        workbook.save(output)
        media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        filename = f'jan-kalyan-ai-report-{report_id}.xlsx'
        content = output.getvalue()
    elif format == "pdf":
        output = BytesIO()
        styles = getSampleStyleSheet()
        title = Paragraph("Jan Kalyan AI Governance Analytics Report", styles["Title"])
        table_rows = [
            [Paragraph(escape(str(value)), styles["BodyText"]) for value in row]
            for row in rows
        ]
        table = Table(table_rows, repeatRows=0, colWidths=[140, 230, 80])
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#dce8f5")),
            ("BACKGROUND", (0, 12), (-1, 12), colors.HexColor("#dce8f5")),
            ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#c5ced8")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
        ]))
        SimpleDocTemplate(output, pagesize=letter, title="Jan Kalyan AI Analytics").build(
            [title, Spacer(1, 12), table]
        )
        media_type = "application/pdf"
        filename = f'jan-kalyan-ai-report-{report_id}.pdf'
        content = output.getvalue()
    else:
        output = StringIO()
        writer = csv.writer(output)
        for row in rows:
            writer.writerow([_spreadsheet_safe(value) for value in row])
        media_type = "text/csv"
        filename = f'jan-kalyan-ai-report-{report_id}.csv'
        content = output.getvalue()
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.get("/api/v1/analytics/export")
def analytics_export(
    start_date: date | None = None,
    end_date: date | None = None,
    department: str | None = Query(default=None, max_length=120),
    district: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    language: Literal["bn", "hi", "en"] | None = None,
    user: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data = _analytics_snapshot(db, start_date, end_date, department, district, category, language)
    _audit(db, user, "analytics_export")
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(["metric", "group", "count"])
    writer.writerow(["reporting_period", "start_date", data["reporting_period"]["start_date"] or "all available"])
    writer.writerow(["reporting_period", "end_date", data["reporting_period"]["end_date"] or "all available"])
    writer.writerow(["source", "records", data["source"]])
    writer.writerow(["generated_at", "utc", data["generated_at"]])
    writer.writerow([
        "total_grievances",
        "all",
        data["total_grievances"] if data["total_grievances"] is not None else "",
    ])
    for metric in ("grievance_categories", "departments", "languages", "districts"):
        for group in data[metric]:
            writer.writerow([
                metric,
                _spreadsheet_safe(group["label"]),
                group["count"] if group["count"] is not None else "",
            ])
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="jan-kalyan-ai-analytics.csv"'},
    )
