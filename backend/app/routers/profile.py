"""Profile updates.

VULN VB-07: mass assignment — every field in the JSON body is blindly
written onto the User ORM object, including `role` and `password_hash`.
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_token_claims
from ..models import User

router = APIRouter(prefix="/api", tags=["profile"])


@router.get("/me")
def read_profile(db: Session = Depends(get_db), claims: dict = Depends(get_token_claims)):
    user = db.get(User, int(claims["sub"]))
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "bio": user.bio,
    }


@router.patch("/me")
async def update_profile(
    request: Request,
    db: Session = Depends(get_db),
    claims: dict = Depends(get_token_claims),
):
    user = db.get(User, int(claims["sub"]))
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    body = await request.json()
    if not isinstance(body, dict):
        raise HTTPException(status_code=400, detail="JSON object expected")

    # VULN VB-07: allow-list is just "anything that exists on the model".
    for key, value in body.items():
        if key != "id" and hasattr(user, key):
            setattr(user, key, value)

    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "bio": user.bio,
    }
