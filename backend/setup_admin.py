from getpass import getpass
from hmac import compare_digest
import os
from pathlib import Path
import re
import secrets
import sys

from dotenv import set_key, unset_key
from pydantic import EmailStr, TypeAdapter, ValidationError


BACKEND_DIR = Path(__file__).resolve().parent
ENV_FILE = BACKEND_DIR / ".env"


def main() -> None:
    os.chdir(BACKEND_DIR)
    print("Local administrator setup (do not use this script for production hosting).")

    try:
        email = str(TypeAdapter(EmailStr).validate_python(input("Administrator email: ").strip())).casefold()
    except ValidationError:
        raise SystemExit("Enter a valid administrator email address.") from None

    mobile = input("Administrator 10-digit mobile number for OTP: ").strip()
    if not re.fullmatch(r"[6-9][0-9]{9}", mobile):
        raise SystemExit("Enter a valid 10-digit Indian mobile number.")

    password = getpass("Choose an administrator password (at least 12 characters): ")
    if len(password) < 12:
        raise SystemExit("Use at least 12 characters, especially for an internet-facing administrator.")
    confirmation = getpass("Confirm administrator password: ")
    if not compare_digest(password, confirmation):
        raise SystemExit("The passwords did not match.")

    jwt_secret = secrets.token_urlsafe(48)
    set_key(str(ENV_FILE), "LOKSETU_ADMIN_EMAIL", email)
    set_key(str(ENV_FILE), "LOKSETU_ADMIN_MOBILE", mobile)
    set_key(str(ENV_FILE), "LOKSETU_JWT_SECRET", jwt_secret)
    set_key(str(ENV_FILE), "LOKSETU_COOKIE_SECURE", "false")
    unset_key(str(ENV_FILE), "LOKSETU_ADMIN_PASSWORD")

    os.environ["LOKSETU_ADMIN_EMAIL"] = email
    os.environ["LOKSETU_ADMIN_MOBILE"] = mobile
    os.environ["LOKSETU_JWT_SECRET"] = jwt_secret
    os.environ["LOKSETU_COOKIE_SECURE"] = "false"
    os.environ.pop("LOKSETU_ADMIN_PASSWORD", None)

    from app.auth import password_hash
    from app.database import AdminUser, Base, SessionLocal, engine

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        admin = db.get(AdminUser, email)
        if admin is None:
            admin = AdminUser(email=email, role="admin", is_active=True)
            db.add(admin)
        admin.password_hash = password_hash.hash(password)
        admin.role = "admin"
        admin.is_active = True
        db.commit()

    print("Administrator configured. Restart the backend and sign in with the email and password you entered.")
    print(f"Local settings saved to {ENV_FILE}; the password is only stored as a hash in the database. Keep the file private.")


if __name__ == "__main__":
    main()
