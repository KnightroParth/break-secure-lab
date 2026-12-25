"""Shared FastAPI dependencies."""
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import config

bearer_scheme = HTTPBearer(auto_error=False)


def get_token_claims(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        return jwt.decode(
            credentials.credentials,
            config.JWT_SECRET,
            algorithms=[config.JWT_ALGORITHM],
        )
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def require_admin(claims: dict = Depends(get_token_claims)) -> dict:
    # VULN VB-02: the authorization decision trusts the "role" claim straight
    # from the (weakly signed) token and never re-checks the database.
    if claims.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return claims
