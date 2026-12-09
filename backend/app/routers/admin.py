import uuid
from datetime import timedelta
from math import ceil
from pathlib import Path

from fastapi import APIRouter, HTTPException, Query, UploadFile
from sqlalchemy import func, or_
from sqlalchemy.orm import selectinload
from sqlmodel import col, select

from ..config import settings
from ..models import PAID_STATUSES, Category, Order, OrderStatus, Product, ProductImage, User, Variant, utcnow
from ..schemas import (
    AdminProductPage,
    AdminProductRow,
    CategoryIn,
    CategoryOut,
    CustomerPage,
    CustomerRow,
    DayTotal,
    LowStock,
    OrderOut,
    OrderStatusUpdate,
    OrderSummaryPage,
    ProductDetail,
    ProductIn,
    StatsOut,
)
from ..security import AdminDep, SessionDep
from ..services import PRODUCT_LOAD, category_out, get_product_or_404, order_summary, product_detail, unique_slug
from ..utils import slugify
from .orders import restore_stock

router = APIRouter(prefix="/api/admin", tags=["admin"])

PAGE = 20


# ---------- dashboard ----------
@router.get("/stats", response_model=StatsOut)
def stats(_: AdminDep, session: SessionDep):
    paid = col(Order.status).in_(PAID_STATUSES)
    revenue = session.exec(select(func.coalesce(func.sum(Order.total), 0)).where(paid)).one()
    since = utcnow() - timedelta(days=13)
    since = since.replace(hour=0, minute=0, second=0, microsecond=0)
    recent_paid = session.exec(select(Order).where(paid, Order.created_at >= since)).all()
    by_day: dict[str, DayTotal] = {}
    for i in range(14):
        d = (since + timedelta(days=i)).date().isoformat()
        by_day[d] = DayTotal(date=d, total=0, orders=0)
    for o in recent_paid:
        d = o.created_at.date().isoformat()
        if d in by_day:
            by_day[d].total += o.total
            by_day[d].orders += 1

    low = session.exec(
        select(Variant, Product.name)
        .join(Product, col(Product.id) == Variant.product_id)
        .where(Variant.stock <= 3, Product.is_active == True)  # noqa: E712
        .order_by(col(Variant.stock))
        .limit(8)
    ).all()
    recent = session.exec(select(Order).options(selectinload(Order.items)).order_by(col(Order.id).desc()).limit(6)).all()  # type: ignore[arg-type]
    return StatsOut(
        revenue=revenue,
        orders_count=session.exec(select(func.count()).select_from(Order)).one(),
        pending_count=session.exec(select(func.count()).select_from(Order).where(col(Order.status).in_([OrderStatus.paid, OrderStatus.processing]))).one(),
        products_count=session.exec(select(func.count()).select_from(Product)).one(),
        customers_count=session.exec(select(func.count()).select_from(User).where(User.is_admin == False)).one(),  # noqa: E712
        sales_by_day=list(by_day.values()),
        low_stock=[LowStock(product_id=v.product_id, product_name=n, size=v.size, color_name=v.color_name, stock=v.stock) for v, n in low],
        recent_orders=[order_summary(o) for o in recent],
    )


# ---------- products ----------
@router.get("/products", response_model=AdminProductPage)
def admin_products(_: AdminDep, session: SessionDep, q: str | None = None, category_id: int | None = None, page: int = Query(1, ge=1)):
    conds = []
    if q and q.strip():
        conds.append(or_(col(Product.name).ilike(f"%{q.strip()}%"), col(Product.slug).ilike(f"%{q.strip()}%")))
    if category_id:
        conds.append(Product.category_id == category_id)
    total = session.exec(select(func.count()).select_from(Product).where(*conds)).one()
    rows = session.exec(
        select(Product).where(*conds).options(*PRODUCT_LOAD).order_by(col(Product.id).desc()).offset((page - 1) * PAGE).limit(PAGE)
    ).all()
    items = [
        AdminProductRow(
            id=p.id,  # type: ignore[arg-type]
            name=p.name,
            slug=p.slug,
            price=p.price,
            compare_at_price=p.compare_at_price,
            image=p.images[0].url if p.images else "",
            category=p.category.name if p.category else "—",
            is_active=p.is_active,
            is_featured=p.is_featured,
            total_stock=sum(v.stock for v in p.variants),
            sold_count=p.sold_count,
        )
        for p in rows
    ]
    return AdminProductPage(items=items, total=total, page=page, pages=max(1, ceil(total / PAGE)))


@router.get("/products/{product_id}", response_model=ProductDetail)
def admin_product(product_id: int, _: AdminDep, session: SessionDep):
    return product_detail(get_product_or_404(session, id=product_id))


def _apply(session: SessionDep, p: Product, body: ProductIn) -> None:
    if body.category_id is not None and session.get(Category, body.category_id) is None:
        raise HTTPException(422, "دسته‌بندی انتخاب‌شده وجود ندارد")
    if body.compare_at_price is not None and body.compare_at_price <= body.price:
        raise HTTPException(422, "قیمت قبل از تخفیف باید بیشتر از قیمت فروش باشد")
    keys = [(v.size.strip().upper(), v.color_name.strip()) for v in body.variants]
    if len(keys) != len(set(keys)):
        raise HTTPException(422, "ترکیب سایز و رنگ تکراری است")

    p.name = body.name.strip()
    p.slug = unique_slug(session, Product, slugify(body.slug or body.name), exclude_id=p.id)
    p.description = body.description
    p.price = body.price
    p.compare_at_price = body.compare_at_price
    p.category_id = body.category_id
    p.is_active = body.is_active
    p.is_featured = body.is_featured
    p.images = [ProductImage(url=u, sort_order=i) for i, u in enumerate(body.images) if u.strip()]

    # upsert variants by id so existing carts (which store variant ids) keep working
    existing = {v.id: v for v in p.variants}
    kept: list[Variant] = []
    for vin in body.variants:
        v = existing.get(vin.id) if vin.id else None
        if v is None:
            v = Variant(size=vin.size, color_name=vin.color_name)
        v.size = vin.size.strip().upper()
        v.color_name = vin.color_name.strip()
        v.color_hex = vin.color_hex
        v.stock = vin.stock
        kept.append(v)
    p.variants = kept


@router.post("/products", response_model=ProductDetail, status_code=201)
def create_product(body: ProductIn, _: AdminDep, session: SessionDep):
    p = Product(name=body.name, slug="", price=body.price)
    _apply(session, p, body)
    session.add(p)
    session.commit()
    return product_detail(get_product_or_404(session, id=p.id))


@router.put("/products/{product_id}", response_model=ProductDetail)
def update_product(product_id: int, body: ProductIn, _: AdminDep, session: SessionDep):
    p = get_product_or_404(session, id=product_id)
    _apply(session, p, body)
    session.add(p)
    session.commit()
    return product_detail(get_product_or_404(session, id=product_id))


@router.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: int, _: AdminDep, session: SessionDep):
    p = get_product_or_404(session, id=product_id)
    session.delete(p)
    session.commit()


# ---------- categories ----------
@router.post("/categories", response_model=CategoryOut, status_code=201)
def create_category(body: CategoryIn, _: AdminDep, session: SessionDep):
    c = Category(**body.model_dump(exclude={"slug"}), slug=unique_slug(session, Category, slugify(body.slug or body.name)))
    session.add(c)
    session.commit()
    session.refresh(c)
    return category_out(c)


@router.put("/categories/{category_id}", response_model=CategoryOut)
def update_category(category_id: int, body: CategoryIn, _: AdminDep, session: SessionDep):
    c = session.get(Category, category_id)
    if c is None:
        raise HTTPException(404, "دسته‌بندی پیدا نشد")
    for k, v in body.model_dump(exclude={"slug"}).items():
        setattr(c, k, v)
    c.slug = unique_slug(session, Category, slugify(body.slug or body.name), exclude_id=c.id)
    session.add(c)
    session.commit()
    session.refresh(c)
    return category_out(c)


@router.delete("/categories/{category_id}", status_code=204)
def delete_category(category_id: int, _: AdminDep, session: SessionDep):
    c = session.get(Category, category_id)
    if c is None:
        raise HTTPException(404, "دسته‌بندی پیدا نشد")
    for p in session.exec(select(Product).where(Product.category_id == category_id)).all():
        p.category_id = None
        session.add(p)
    session.delete(c)
    session.commit()


# ---------- orders ----------
@router.get("/orders", response_model=OrderSummaryPage)
def admin_orders(_: AdminDep, session: SessionDep, status: OrderStatus | None = None, q: str | None = None, page: int = Query(1, ge=1)):
    conds = []
    if status:
        conds.append(Order.status == status)
    if q and q.strip():
        like = f"%{q.strip()}%"
        conds.append(or_(col(Order.code).ilike(like), col(Order.full_name).ilike(like), col(Order.phone).ilike(like)))
    total = session.exec(select(func.count()).select_from(Order).where(*conds)).one()
    rows = session.exec(
        select(Order).where(*conds).options(selectinload(Order.items)).order_by(col(Order.id).desc()).offset((page - 1) * PAGE).limit(PAGE)  # type: ignore[arg-type]
    ).all()
    return OrderSummaryPage(items=[order_summary(o) for o in rows], total=total, page=page, pages=max(1, ceil(total / PAGE)))


def _order(session: SessionDep, code: str) -> Order:
    o = session.exec(select(Order).where(Order.code == code).options(selectinload(Order.items))).first()  # type: ignore[arg-type]
    if o is None:
        raise HTTPException(404, "سفارش پیدا نشد")
    return o


@router.get("/orders/{code}", response_model=OrderOut)
def admin_order(code: str, _: AdminDep, session: SessionDep):
    return _order(session, code)


@router.patch("/orders/{code}", response_model=OrderOut)
def update_order_status(code: str, body: OrderStatusUpdate, _: AdminDep, session: SessionDep):
    o = _order(session, code)
    if o.status == body.status:
        return o
    if o.status == OrderStatus.cancelled:
        raise HTTPException(409, "سفارش لغوشده قابل تغییر نیست")
    if body.status == OrderStatus.cancelled:
        restore_stock(session, o)
    elif o.status == OrderStatus.pending and body.status in PAID_STATUSES:
        o.paid_at = utcnow()
        for item in o.items:
            if item.product_id and (p := session.get(Product, item.product_id)):
                p.sold_count += item.quantity
                session.add(p)
    o.status = body.status
    session.add(o)
    session.commit()
    session.refresh(o)
    return o


# ---------- customers ----------
@router.get("/customers", response_model=CustomerPage)
def customers(_: AdminDep, session: SessionDep, q: str | None = None, page: int = Query(1, ge=1)):
    conds = []
    if q and q.strip():
        like = f"%{q.strip()}%"
        conds.append(or_(col(User.phone).ilike(like), col(User.full_name).ilike(like)))
    total = session.exec(select(func.count()).select_from(User).where(*conds)).one()
    users = session.exec(select(User).where(*conds).order_by(col(User.id).desc()).offset((page - 1) * PAGE).limit(PAGE)).all()
    ids = [u.id for u in users]
    agg = {
        uid: (n, s)
        for uid, n, s in session.exec(
            select(Order.user_id, func.count(), func.coalesce(func.sum(Order.total), 0))
            .where(col(Order.user_id).in_(ids), col(Order.status).in_(PAID_STATUSES))
            .group_by(Order.user_id)
        ).all()
    }
    items = [
        CustomerRow(
            id=u.id,  # type: ignore[arg-type]
            phone=u.phone,
            full_name=u.full_name,
            is_admin=u.is_admin,
            created_at=u.created_at,
            orders=agg.get(u.id, (0, 0))[0],
            spent=agg.get(u.id, (0, 0))[1],
        )
        for u in users
    ]
    return CustomerPage(items=items, total=total, page=page, pages=max(1, ceil(total / PAGE)))


# ---------- uploads ----------
ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif"}


@router.post("/upload")
async def upload(file: UploadFile, _: AdminDep):
    ext = ALLOWED.get(file.content_type or "")
    if not ext:
        raise HTTPException(415, "فقط تصاویر JPG، PNG، WEBP یا AVIF مجاز است")
    data = await file.read(settings.max_upload_mb * 1024 * 1024 + 1)
    if len(data) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(413, f"حداکثر حجم تصویر {settings.max_upload_mb} مگابایت است")
    folder = Path(settings.media_dir) / "uploads"
    folder.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex}{ext}"
    (folder / name).write_bytes(data)
    return {"url": f"{settings.public_base_url}/media/uploads/{name}"}
