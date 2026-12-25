"""Registration, login and "who am I".

VULN VB-11: login has no rate limiting / lockout, so passwords can be
brute-forced at full speed.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_token_claims
from ..models import User
from ..schemas import LoginIn, RegisterIn
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register")
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if db.query(User).filter_by(email=email).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        name=payload.name.strip() or email.split("@")[0],
        role="customer",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"access_token": create_access_token(user), "token_type": "bearer"}


@router.post("/login")
def login(payload: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(email=payload.email.strip().lower()).first()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"access_token": create_access_token(user), "token_type": "bearer"}


@router.get("/me")
def me(claims: dict = Depends(get_token_claims)):
    # Returns whatever the token claims — see VB-02.
    return {
        "id": int(claims["sub"]),
        "email": claims.get("email"),
        "name": claims.get("name"),
        "role": claims.get("role"),
    }
