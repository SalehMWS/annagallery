import re

from fastapi import APIRouter, HTTPException
from sqlalchemy import update
from sqlalchemy.orm import selectinload
from sqlmodel import Session, col, select

from ..models import Order, OrderItem, OrderStatus, Product, Variant, utcnow
from ..schemas import CartLine, OrderCreate, OrderOut, OrderSummary, QuoteIn, QuoteLine, QuoteOut
from ..security import SessionDep, UserDep
from ..services import load_variants, new_order_code, order_summary, shipping_for
from ..utils import normalize_phone, to_latin_digits
from ..config import settings

router = APIRouter(prefix="/api/orders", tags=["orders"])


def _merge(lines: list[CartLine]) -> dict[int, int]:
    merged: dict[int, int] = {}
    for line in lines:
        merged[line.variant_id] = merged.get(line.variant_id, 0) + line.quantity
    return merged


def restore_stock(session: Session, order: Order) -> None:
    for item in order.items:
        if item.variant_id:
            session.execute(update(Variant).where(col(Variant.id) == item.variant_id).values(stock=Variant.stock + item.quantity))


@router.post("/quote", response_model=QuoteOut)
def quote(body: QuoteIn, session: SessionDep):
    """Validates a cart against live prices and stock (no login needed)."""
    merged = _merge(body.items)
    variants = load_variants(session, list(merged))
    lines, subtotal = [], 0
    for vid, qty in merged.items():
        v = variants.get(vid)
        if v is None or v.product is None or not v.product.is_active:
            lines.append(QuoteLine(variant_id=vid, available=0, unit_price=0, ok=False))
            continue
        ok = v.stock >= qty
        lines.append(QuoteLine(variant_id=vid, available=v.stock, unit_price=v.product.price, ok=ok))
        subtotal += v.product.price * min(qty, v.stock)
    shipping = shipping_for(subtotal)
    return QuoteOut(lines=lines, subtotal=subtotal, shipping=shipping, total=subtotal + shipping, free_shipping_over=settings.free_shipping_over)


@router.post("", response_model=OrderOut, status_code=201)
def create_order(body: OrderCreate, user: UserDep, session: SessionDep):
    phone = normalize_phone(body.phone)
    if not phone:
        raise HTTPException(422, "شماره موبایل گیرنده معتبر نیست")
    postal = re.sub(r"\D", "", to_latin_digits(body.postal_code))
    if len(postal) != 10:
        raise HTTPException(422, "کد پستی باید ۱۰ رقم باشد")

    merged = _merge(body.items)
    variants = load_variants(session, list(merged))
    items: list[OrderItem] = []
    subtotal = 0
    for vid, qty in merged.items():
        v = variants.get(vid)
        p: Product | None = v.product if v else None
        if v is None or p is None or not p.is_active:
            raise HTTPException(409, "یکی از محصولات سبد خرید دیگر موجود نیست")
        # atomic reserve: only succeeds if enough stock is left
        res = session.execute(
            update(Variant).where(col(Variant.id) == vid, col(Variant.stock) >= qty).values(stock=Variant.stock - qty)
        )
        if res.rowcount != 1:  # type: ignore[attr-defined]
            session.rollback()
            raise HTTPException(409, f"موجودی «{p.name}» ({v.size} / {v.color_name}) کافی نیست")
        subtotal += p.price * qty
        items.append(
            OrderItem(
                product_id=p.id,
                variant_id=v.id,
                product_name=p.name,
                product_slug=p.slug,
                image=p.images[0].url if p.images else "",
                size=v.size,
                color_name=v.color_name,
                unit_price=p.price,
                quantity=qty,
            )
        )

    shipping = shipping_for(subtotal)
    order = Order(
        code=new_order_code(session),
        user_id=user.id,  # type: ignore[arg-type]
        full_name=body.full_name.strip(),
        phone=phone,
        province=body.province.strip(),
        city=body.city.strip(),
        address=body.address.strip(),
        postal_code=postal,
        note=body.note.strip(),
        subtotal=subtotal,
        shipping=shipping,
        total=subtotal + shipping,
        items=items,
    )
    if not user.full_name:
        user.full_name = order.full_name
        session.add(user)
    session.add(order)
    session.commit()
    session.refresh(order)
    return order


def _my_order(session: Session, user_id: int, code: str) -> Order:
    order = session.exec(
        select(Order).where(Order.code == code, Order.user_id == user_id).options(selectinload(Order.items))  # type: ignore[arg-type]
    ).first()
    if order is None:
        raise HTTPException(404, "سفارش پیدا نشد")
    return order


@router.get("", response_model=list[OrderSummary])
def my_orders(user: UserDep, session: SessionDep):
    rows = session.exec(
        select(Order).where(Order.user_id == user.id).options(selectinload(Order.items)).order_by(col(Order.id).desc())  # type: ignore[arg-type]
    ).all()
    return [order_summary(o) for o in rows]


@router.get("/{code}", response_model=OrderOut)
def my_order(code: str, user: UserDep, session: SessionDep):
    return _my_order(session, user.id, code)  # type: ignore[arg-type]


@router.post("/{code}/pay", response_model=OrderOut)
def pay(code: str, user: UserDep, session: SessionDep):
    """Mock payment gateway. Replace with Zarinpal/IDPay request+verify for production."""
    order = _my_order(session, user.id, code)  # type: ignore[arg-type]
    if order.status != OrderStatus.pending:
        raise HTTPException(409, "این سفارش قابل پرداخت نیست")
    order.status = OrderStatus.paid
    order.paid_at = utcnow()
    for item in order.items:
        if item.product_id and (p := session.get(Product, item.product_id)):
            p.sold_count += item.quantity
            session.add(p)
    session.add(order)
    session.commit()
    session.refresh(order)
    return order


@router.post("/{code}/cancel", response_model=OrderOut)
def cancel(code: str, user: UserDep, session: SessionDep):
    order = _my_order(session, user.id, code)  # type: ignore[arg-type]
    if order.status != OrderStatus.pending:
        raise HTTPException(409, "فقط سفارش‌های پرداخت‌نشده قابل لغو هستند")
    restore_stock(session, order)
    order.status = OrderStatus.cancelled
    session.add(order)
    session.commit()
    session.refresh(order)
    return order
