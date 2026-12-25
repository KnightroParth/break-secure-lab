"""Customer orders.

VULN VB-03: GET /api/orders/{order_id} never checks that the order belongs
to the caller — classic IDOR.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_token_claims
from ..models import Order, Product, User

router = APIRouter(prefix="/api/orders", tags=["orders"])


def order_out(order: Order, db: Session) -> dict:
    product = db.get(Product, order.product_id)
    user = db.get(User, order.user_id)
    return {
        "id": order.id,
        "user_id": order.user_id,
        "customer_email": user.email if user else None,
        "product_id": order.product_id,
        "product_name": product.name if product else None,
        "quantity": order.quantity,
        "total": order.total,
        "status": order.status,
        "shipping_address": order.shipping_address,
        "created_at": order.created_at.isoformat() if order.created_at else None,
    }


@router.get("")
def my_orders(db: Session = Depends(get_db), claims: dict = Depends(get_token_claims)):
    orders = (
        db.query(Order)
        .filter(Order.user_id == int(claims["sub"]))
        .order_by(Order.id)
        .all()
    )
    return [order_out(o, db) for o in orders]


@router.get("/{order_id}")
def get_order(order_id: int, db: Session = Depends(get_db), claims: dict = Depends(get_token_claims)):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    # VULN VB-03: no `order.user_id == int(claims["sub"])` check anywhere.
    return order_out(order, db)
