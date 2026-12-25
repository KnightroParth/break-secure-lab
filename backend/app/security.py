"""Password hashing + JWT helpers.

Keep in mind this is a *deliberately vulnerable* lab app: the JWT settings
here are planted weaknesses (weak secret, no expiry, role claim trusted
without a DB check). See docs/answer-key.md.
"""
import hashlib
import hmac
import os

import jwt

from . import config


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or os.urandom(16).hex()
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), bytes.fromhex(salt), 120_000
    ).hex()
    return f"pbkdf2_sha256${salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _, salt, _ = stored.split("$", 2)
    except ValueError:
        return False
    return hmac.compare_digest(hash_password(password, salt), stored)


def create_access_token(user) -> str:
    # VULN VB-01: static weak secret (config.JWT_SECRET) and no "exp" claim,
    # so tokens never expire. VULN VB-02: "role" is trusted straight from
    # the token by the admin dependency.
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "name": user.name,
        "role": user.role,
    }
    return jwt.encode(payload, config.JWT_SECRET, algorithm=config.JWT_ALGORITHM)
