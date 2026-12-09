"""Serializers and shared business logic."""

import secrets

from fastapi import HTTPException
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from .config import settings
from .models import Category, Order, Product, Variant
from .schemas import CategoryOut, ColorOut, OrderSummary, ProductCard, ProductDetail, VariantOut
from .utils import size_key

PRODUCT_LOAD = (
    selectinload(Product.images),  # type: ignore[arg-type]
    selectinload(Product.variants),  # type: ignore[arg-type]
    selectinload(Product.category),  # type: ignore[arg-type]
)


def category_out(c: Category | None, count: int = 0) -> CategoryOut | None:
    if c is None:
        return None
    return CategoryOut.model_validate(c, from_attributes=True).model_copy(update={"product_count": count})


def _colors(p: Product) -> list[ColorOut]:
    seen: dict[str, ColorOut] = {}
    for v in p.variants:
        seen.setdefault(v.color_name, ColorOut(name=v.color_name, hex=v.color_hex))
    return list(seen.values())


def product_card(p: Product) -> ProductCard:
    return ProductCard(
        id=p.id,  # type: ignore[arg-type]
        name=p.name,
        slug=p.slug,
        price=p.price,
        compare_at_price=p.compare_at_price,
        images=[i.url for i in p.images],
        category=category_out(p.category),
        colors=_colors(p),
        sizes=sorted({v.size for v in p.variants}, key=size_key),
        is_featured=p.is_featured,
        in_stock=any(v.stock > 0 for v in p.variants),
        created_at=p.created_at,
    )


def product_detail(p: Product) -> ProductDetail:
    return ProductDetail(
        **product_card(p).model_dump(),
        description=p.description,
        variants=[VariantOut.model_validate(v) for v in p.variants],
        sold_count=p.sold_count,
        is_active=p.is_active,
    )


def order_summary(o: Order) -> OrderSummary:
    return OrderSummary(
        id=o.id,  # type: ignore[arg-type]
        code=o.code,
        status=o.status,
        full_name=o.full_name,
        total=o.total,
        created_at=o.created_at,
        item_count=sum(i.quantity for i in o.items),
    )


def shipping_for(subtotal: int) -> int:
    if subtotal == 0 or subtotal >= settings.free_shipping_over:
        return 0
    return settings.shipping_fee


def new_order_code(session: Session) -> str:
    while True:
        code = f"AG-{secrets.randbelow(900000) + 100000}"
        if not session.exec(select(Order).where(Order.code == code)).first():
            return code


def load_variants(session: Session, ids: list[int]) -> dict[int, Variant]:
    if not ids:
        return {}
    rows = session.exec(
        select(Variant)
        .where(Variant.id.in_(ids))  # type: ignore[union-attr]
        .options(selectinload(Variant.product).selectinload(Product.images))  # type: ignore[arg-type]
    ).all()
    return {v.id: v for v in rows}  # type: ignore[misc]


def unique_slug(session: Session, model: type[Product] | type[Category], base: str, exclude_id: int | None = None) -> str:
    slug, n = base, 2
    while True:
        row = session.exec(select(model).where(model.slug == slug)).first()
        if row is None or row.id == exclude_id:
            return slug
        slug, n = f"{base}-{n}", n + 1


def get_product_or_404(session: Session, **where) -> Product:
    stmt = select(Product).options(*PRODUCT_LOAD)
    for k, v in where.items():
        stmt = stmt.where(getattr(Product, k) == v)
    p = session.exec(stmt).first()
    if p is None:
        raise HTTPException(404, "محصول پیدا نشد")
    return p
