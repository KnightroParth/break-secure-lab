"""Mock "Sign in with Google" provider.

VULN VB-08: redirect_uri is validated with a naive ``startswith`` prefix
check, so a URL like ``http://localhost:3000@evil.example`` (userinfo
trick — the real host is evil.example) is accepted and the authorization
code is delivered to the attacker. The flow also has no ``state``
parameter (login CSRF).

The "provider" is part of the same process purely for lab convenience — it
skips the real Google consent screen and signs in as whatever `email` is
passed (demo shortcut, documented in the README).
"""
import secrets

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from .. import config
from ..database import get_db
from ..models import OAuthCode, User
from ..schemas import OAuthTokenIn
from ..security import create_access_token

router = APIRouter(prefix="/api/oauth/google", tags=["oauth"])


@router.get("/authorize")
def authorize(
    redirect_uri: str,
    email: str,
    db: Session = Depends(get_db),
):
    # VULN VB-08: naive prefix check — an attacker-controlled host that
    # merely *starts with* the allowed prefix slips through.
    if not redirect_uri.startswith(config.OAUTH_ALLOWED_REDIRECT_PREFIX):
        raise HTTPException(status_code=400, detail="redirect_uri not allowed")

    user = db.query(User).filter_by(email=email.strip().lower()).first()
    if user is None:
        raise HTTPException(status_code=404, detail="Unknown account for demo IdP")

    code = secrets.token_urlsafe(24)
    db.add(OAuthCode(code=code, email=user.email, redirect_uri=redirect_uri))
    db.commit()

    return RedirectResponse(f"{redirect_uri}?code={code}", status_code=302)


@router.post("/token")
def exchange_code(payload: OAuthTokenIn, db: Session = Depends(get_db)):
    record = db.query(OAuthCode).filter_by(code=payload.code).first()
    if record is None:
        raise HTTPException(status_code=400, detail="Invalid authorization code")
    user = db.query(User).filter_by(email=record.email).first()
    if user is None:
        raise HTTPException(status_code=400, detail="Account no longer exists")
    return {"access_token": create_access_token(user), "token_type": "bearer"}
