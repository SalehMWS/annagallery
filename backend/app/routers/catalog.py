from math import ceil
from typing import Literal

from fastapi import APIRouter, Query
from sqlalchemy import exists, func, or_
from sqlmodel import col, select

from ..models import Category, Product, Variant
from ..schemas import CategoryOut, FiltersOut, ColorOut, ProductCard, ProductDetail, ProductPage
from ..security import SessionDep
from ..services import PRODUCT_LOAD, category_out, get_product_or_404, product_card, product_detail
from ..utils import size_key

router = APIRouter(prefix="/api", tags=["catalog"])

SortKey = Literal["newest", "price_asc", "price_desc", "popular", "discount"]


@router.get("/categories", response_model=list[CategoryOut])
def categories(session: SessionDep):
    counts = dict(
        session.exec(
            select(Product.category_id, func.count()).where(Product.is_active == True).group_by(Product.category_id)  # noqa: E712
        ).all()
    )
    cats = session.exec(select(Category).order_by(Category.sort_order, Category.id)).all()
    return [category_out(c, counts.get(c.id, 0)) for c in cats]


@router.get("/products", response_model=ProductPage)
def list_products(
    session: SessionDep,
    category: str | None = None,
    q: str | None = None,
    min_price: int | None = None,
    max_price: int | None = None,
    size: list[str] = Query(default=[]),
    color: list[str] = Query(default=[]),
    on_sale: bool = False,
    featured: bool = False,
    in_stock: bool = False,
    sort: SortKey = "newest",
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=48),
):
    conds = [Product.is_active == True]  # noqa: E712
    if category:
        conds.append(col(Product.category_id).in_(select(Category.id).where(Category.slug == category)))
    if q and q.strip():
        like = f"%{q.strip()}%"
        conds.append(or_(col(Product.name).ilike(like), col(Product.description).ilike(like)))
    if min_price is not None:
        conds.append(Product.price >= min_price)
    if max_price is not None:
        conds.append(Product.price <= max_price)
    if on_sale:
        conds.append(col(Product.compare_at_price).is_not(None))
        conds.append(col(Product.compare_at_price) > Product.price)
    if featured:
        conds.append(Product.is_featured == True)  # noqa: E712
    if size or color or in_stock:
        vconds = [Variant.product_id == Product.id]
        if size:
            vconds.append(col(Variant.size).in_(size))
        if color:
            vconds.append(col(Variant.color_name).in_(color))
        if in_stock:
            vconds.append(Variant.stock > 0)
        conds.append(exists().where(*vconds))

    total = session.exec(select(func.count()).select_from(Product).where(*conds)).one()

    order = {
        "newest": [col(Product.created_at).desc(), col(Product.id).desc()],
        "price_asc": [col(Product.price).asc()],
        "price_desc": [col(Product.price).desc()],
        "popular": [col(Product.sold_count).desc(), col(Product.id).desc()],
        "discount": [(func.coalesce(Product.compare_at_price, Product.price) - Product.price).desc()],
    }[sort]
    rows = session.exec(
        select(Product).where(*conds).options(*PRODUCT_LOAD).order_by(*order).offset((page - 1) * page_size).limit(page_size)
    ).all()
    return ProductPage(
        items=[product_card(p) for p in rows], total=total, page=page, page_size=page_size, pages=max(1, ceil(total / page_size))
    )


@router.get("/products/filters", response_model=FiltersOut)
def filters(session: SessionDep, category: str | None = None):
    pconds = [Product.is_active == True]  # noqa: E712
    if category:
        pconds.append(col(Product.category_id).in_(select(Category.id).where(Category.slug == category)))
    active_ids = select(Product.id).where(*pconds)
    sizes = session.exec(select(Variant.size).where(col(Variant.product_id).in_(active_ids)).distinct()).all()
    colors = session.exec(select(Variant.color_name, Variant.color_hex).where(col(Variant.product_id).in_(active_ids)).distinct()).all()
    lo, hi = session.exec(select(func.min(Product.price), func.max(Product.price)).where(*pconds)).one()
    seen: dict[str, str] = {}
    for name, hex_ in colors:
        seen.setdefault(name, hex_)
    return FiltersOut(
        sizes=sorted(set(sizes), key=size_key),
        colors=[ColorOut(name=n, hex=h) for n, h in seen.items()],
        min_price=lo or 0,
        max_price=hi or 0,
    )


@router.get("/products/{slug}", response_model=ProductDetail)
def product(slug: str, session: SessionDep):
    return product_detail(get_product_or_404(session, slug=slug, is_active=True))


@router.get("/products/{slug}/related", response_model=list[ProductCard])
def related(slug: str, session: SessionDep, limit: int = Query(4, ge=1, le=12)):
    p = get_product_or_404(session, slug=slug, is_active=True)
    rows = session.exec(
        select(Product)
        .where(Product.is_active == True, Product.id != p.id, Product.category_id == p.category_id)  # noqa: E712
        .options(*PRODUCT_LOAD)
        .order_by(col(Product.sold_count).desc())
        .limit(limit)
    ).all()
    if len(rows) < limit:  # top up with popular items from other categories
        extra = session.exec(
            select(Product)
            .where(Product.is_active == True, col(Product.id).not_in([p.id, *[r.id for r in rows]]))  # noqa: E712
            .options(*PRODUCT_LOAD)
            .order_by(col(Product.sold_count).desc())
            .limit(limit - len(rows))
        ).all()
        rows = [*rows, *extra]
    return [product_card(r) for r in rows]
