"""Product catalogue, search and reviews.

VULN VB-04: the search endpoint interpolates the query straight into raw SQL.
VULN VB-05: review bodies are stored verbatim and rendered as raw HTML by the
frontend (stored XSS).
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_token_claims
from ..models import Product, Review
from ..schemas import ReviewIn

router = APIRouter(prefix="/api", tags=["products"])


def product_out(p: Product) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "description": p.description,
        "price": p.price,
        "emoji": p.emoji,
        "stock": p.stock,
    }


def review_out(r: Review) -> dict:
    return {
        "id": r.id,
        "product_id": r.product_id,
        "author_name": r.author_name,
        "body": r.body,
        "rating": r.rating,
        "created_at": r.created_at.isoformat() if r.created_at else None,
    }


@router.get("/products")
def list_products(db: Session = Depends(get_db)):
    return [product_out(p) for p in db.query(Product).order_by(Product.id).all()]


@router.get("/products/{product_id}")
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    data = product_out(product)
    data["reviews"] = [review_out(r) for r in sorted(product.reviews, key=lambda r: r.id)]
    return data


@router.get("/search")
def search(q: str = Query("", description="Search text"), db: Session = Depends(get_db)):
    # VULN VB-04: classic SQL injection — user input is f-stringed into the
    # raw SQL statement instead of using bound parameters.
    sql = (
        "SELECT id, name, description, price FROM products "
        f"WHERE name LIKE '%{q}%' OR description LIKE '%{q}%'"
    )
    try:
        rows = db.execute(text(sql)).fetchall()
    except Exception as exc:  # leaked SQL error = helpful oracle for attackers
        raise HTTPException(status_code=500, detail=f"SQL error: {exc}")
    return [
        {"id": row[0], "name": row[1], "description": row[2], "price": row[3]}
        for row in rows
    ]


@router.post("/products/{product_id}/reviews", status_code=201)
def add_review(
    product_id: int,
    payload: ReviewIn,
    db: Session = Depends(get_db),
    claims: dict = Depends(get_token_claims),
):
    if db.get(Product, product_id) is None:
        raise HTTPException(status_code=404, detail="Product not found")
    review = Review(
        product_id=product_id,
        user_id=int(claims["sub"]),
        author_name=claims.get("name") or claims.get("email") or "Anonymous",
        body=payload.body,  # VULN VB-05: stored unsanitised
        rating=payload.rating,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review_out(review)
