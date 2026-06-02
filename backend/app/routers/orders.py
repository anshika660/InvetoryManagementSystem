from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app import models, schemas
from app.database import get_db

router = APIRouter(prefix="/api/orders", tags=["orders"])


def _order_query():
    return select(models.Order).options(
        selectinload(models.Order.customer),
        selectinload(models.Order.items).selectinload(models.OrderItem.product),
    )


@router.get("", response_model=list[schemas.OrderOut])
def list_orders(db: Session = Depends(get_db)):
    return db.scalars(_order_query().order_by(models.Order.id.desc())).all()


@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.scalar(_order_query().where(models.Order.id == order_id))
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


@router.post("", response_model=schemas.OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: schemas.OrderCreate, db: Session = Depends(get_db)):
    customer = db.get(models.Customer, payload.customer_id)
    if customer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")

    merged: dict[int, int] = {}
    for item in payload.items:
        merged[item.product_id] = merged.get(item.product_id, 0) + item.quantity

    order = models.Order(customer_id=customer.id, status="confirmed", total_amount=Decimal("0"))
    total = Decimal("0")

    for product_id, quantity in merged.items():
        product = db.get(models.Product, product_id, with_for_update=True)
        if product is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product {product_id} not found",
            )
        if product.stock < quantity:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"Insufficient stock for '{product.name}': "
                    f"requested {quantity}, available {product.stock}"
                ),
            )
        product.stock -= quantity
        line_total = Decimal(str(product.price)) * quantity
        total += line_total
        order.items.append(
            models.OrderItem(
                product_id=product.id, quantity=quantity, unit_price=product.price
            )
        )

    order.total_amount = total
    db.add(order)
    db.commit()

    return db.scalar(_order_query().where(models.Order.id == order.id))
