import hmac
import json
import secrets
from datetime import datetime, timezone

import bcrypt
import pyotp


def generate_totp_secret() -> str:
    return pyotp.random_base32()


def get_totp_uri(secret: str, email: str, issuer: str = "Araguaney") -> str:
    return pyotp.TOTP(secret).provisioning_uri(name=email, issuer_name=issuer)


_VALID_WINDOW = 1  # un paso de 30 s antes o después, por relojes desfasados


def verify_totp_code(secret: str, code: str) -> bool:
    return pyotp.TOTP(secret).verify(code, valid_window=_VALID_WINDOW)


def accepted_totp_step(secret: str, code: str, last_step: int | None) -> int | None:
    """El paso de tiempo del código si es válido y posterior al último usado.

    Sin recordar el último paso, un código capturado servía otra vez durante su
    ventana. Devuelve el paso para guardarlo; None si el código no vale o ya se
    usó.
    """
    totp = pyotp.TOTP(secret)
    now = datetime.now(timezone.utc)
    current = totp.timecode(now)
    for step in range(current - _VALID_WINDOW, current + _VALID_WINDOW + 1):
        if last_step is not None and step <= last_step:
            continue
        if hmac.compare_digest(totp.generate_otp(step), str(code)):
            return step
    return None


def generate_backup_codes(count: int = 10) -> tuple[list[str], list[str]]:
    """Return (plaintext_codes, bcrypt_hashed_codes)."""
    codes = [secrets.token_hex(4).upper() for _ in range(count)]
    hashed = [bcrypt.hashpw(c.encode(), bcrypt.gensalt()).decode() for c in codes]
    return codes, hashed


def verify_backup_code(code: str, hashed_codes_json: str) -> tuple[bool, list[str]]:
    """Verify a backup code. Returns (valid, remaining_hashed_codes)."""
    hashed = json.loads(hashed_codes_json)
    upper = code.upper()
    for i, h in enumerate(hashed):
        if bcrypt.checkpw(upper.encode(), h.encode()):
            return True, hashed[:i] + hashed[i + 1:]
    return False, hashed
