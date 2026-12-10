import json
import os
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from fastapi import HTTPException, status


MSG91_OTP_URL = "https://control.msg91.com/api/v5/otp"


def ensure_msg91_configured() -> None:
    if not os.getenv("MSG91_AUTH_KEY", "").strip() or not os.getenv(
        "MSG91_TEMPLATE_ID", ""
    ).strip():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "MSG91 OTP is not configured. Set MSG91_AUTH_KEY and "
                "MSG91_TEMPLATE_ID in the backend environment."
            ),
        )


def _mobile_international(mobile: str) -> str:
    if len(mobile) != 10 or not mobile.isdigit():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Configure a valid 10-digit Indian mobile number for OTP.",
        )
    return f"91{mobile}"


def _request(url: str, *, method: str, auth_key: str) -> dict:
    request = Request(
        url,
        data=b"" if method == "POST" else None,
        headers={"authkey": auth_key, "Accept": "application/json"},
        method=method,
    )
    try:
        with urlopen(request, timeout=8) as response:
            body = response.read(8192)
    except HTTPError as error:
        error.close()
        if method == "GET" and error.code in {400, 422}:
            return {"type": "error"}
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The OTP provider could not complete the request.",
        ) from None
    except (TimeoutError, URLError):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The OTP provider is temporarily unavailable.",
        ) from None

    try:
        result = json.loads(body)
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The OTP provider returned an unreadable response.",
        ) from None
    if not isinstance(result, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The OTP provider returned an invalid response.",
        )
    return result


def send_msg91_otp(mobile: str) -> None:
    ensure_msg91_configured()
    auth_key = os.environ["MSG91_AUTH_KEY"].strip()
    query = urlencode(
        {
            "template_id": os.environ["MSG91_TEMPLATE_ID"].strip(),
            "mobile": _mobile_international(mobile),
            "otp_length": "6",
            "otp_expiry": "5",
        }
    )
    result = _request(f"{MSG91_OTP_URL}?{query}", method="POST", auth_key=auth_key)
    if result.get("type") != "success":
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="MSG91 could not send the OTP. Check its approved OTP template and account.",
        )


def verify_msg91_otp(mobile: str, otp: str) -> bool:
    ensure_msg91_configured()
    query = urlencode({"mobile": _mobile_international(mobile), "otp": otp})
    result = _request(
        f"{MSG91_OTP_URL}/verify?{query}",
        method="GET",
        auth_key=os.environ["MSG91_AUTH_KEY"].strip(),
    )
    return result.get("type") == "success"
