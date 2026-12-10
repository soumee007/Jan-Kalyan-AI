import json
import os
from datetime import datetime, timedelta, timezone
from hmac import compare_digest

import jwt
from fastapi import Depends, HTTPException, Request, Response, status
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from app.database import AdminUser, AuditEvent, CitizenAccount, get_db


COOKIE_NAME = "loksetu_admin_session"
CITIZEN_COOKIE_NAME = "loksetu_citizen_session"
password_hash = PasswordHash.recommended()


def _jwt_secret() -> str:
    secret = os.getenv("LOKSETU_JWT_SECRET", "")
    if len(secret) < 32:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Administrator authentication is not configured. From the backend "
                "folder run .\\.venv\\Scripts\\python.exe setup_admin.py, then "
                "restart the API. Configure MSG91_AUTH_KEY and MSG91_TEMPLATE_ID "
                "privately to enable the required OTP."
            ),
        )
    return secret


def seed_environment_admin(db: Session) -> None:
    email = os.getenv("LOKSETU_ADMIN_EMAIL", "").strip().casefold()
    password = os.getenv("LOKSETU_ADMIN_PASSWORD", "")
    if not email or not password:
        return
    if len(password) < 12:
        raise RuntimeError("LOKSETU_ADMIN_PASSWORD must be at least 12 characters.")
    existing = db.get(AdminUser, email)
    if existing is None:
        db.add(
            AdminUser(
                email=email,
                password_hash=password_hash.hash(password),
                role="admin",
                is_active=True,
            )
        )
        db.commit()


def issue_admin_session(response: Response, user: AdminUser) -> None:
    secret = _jwt_secret()
    expires = datetime.now(timezone.utc) + timedelta(hours=8)
    token = jwt.encode(
        {"sub": user.email, "role": user.role, "exp": expires},
        secret,
        algorithm="HS256",
    )
    response.set_cookie(
        COOKIE_NAME,
        token,
        httponly=True,
        secure=os.getenv("LOKSETU_COOKIE_SECURE", "true").casefold() == "true",
        samesite="strict",
        max_age=8 * 60 * 60,
        path="/",
    )


def issue_citizen_session(response: Response, user: CitizenAccount) -> None:
    secret = _jwt_secret()
    expires = datetime.now(timezone.utc) + timedelta(hours=8)
    token = jwt.encode(
        {"sub": str(user.id), "role": "citizen", "exp": expires},
        secret,
        algorithm="HS256",
    )
    response.set_cookie(
        CITIZEN_COOKIE_NAME,
        token,
        httponly=True,
        secure=os.getenv("LOKSETU_COOKIE_SECURE", "true").casefold() == "true",
        samesite="strict",
        max_age=8 * 60 * 60,
        path="/",
    )


def authenticate_admin(email: str, password: str, db: Session) -> AdminUser:
    _jwt_secret()
    user = db.get(AdminUser, email.strip().casefold())
    if (
        user is None
        or not user.is_active
        or not password_hash.verify(password, user.password_hash)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator credentials.",
        )
    return user


def require_citizen(
    request: Request,
    db: Session = Depends(get_db),
) -> CitizenAccount:
    token = request.cookies.get(CITIZEN_COOKIE_NAME)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Citizen sign-in is required.",
        )
    try:
        claims = jwt.decode(token, _jwt_secret(), algorithms=["HS256"])
        subject = claims.get("sub")
        if not isinstance(subject, str) or claims.get("role") != "citizen":
            raise ValueError("Invalid citizen claims.")
        user_id = int(subject)
    except (jwt.PyJWTError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Citizen session is invalid or expired.",
        ) from None
    user = db.get(CitizenAccount, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Citizen account is not available.",
        )
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Verify your mobile number before using citizen account features.",
        )
    return user


def require_admin(request: Request, db: Session = Depends(get_db)) -> AdminUser:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Administrator sign-in is required.",
        )
    try:
        claims = jwt.decode(token, _jwt_secret(), algorithms=["HS256"])
        email = claims.get("sub")
        if not isinstance(email, str) or claims.get("role") != "admin":
            raise ValueError("Invalid administrator claims.")
    except (jwt.PyJWTError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Administrator session is invalid or expired.",
        ) from None
    user = db.get(AdminUser, email)
    if user is None or not user.is_active or not compare_digest(user.role, "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access is not available.",
        )
    db.add(
        AuditEvent(
            actor_email=user.email,
            action="analytics_access",
            metadata_json=json.dumps(
                {"path": request.url.path, "method": request.method},
                separators=(",", ":"),
            ),
        )
    )
    db.commit()
    return user
