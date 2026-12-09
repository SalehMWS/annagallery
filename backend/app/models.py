from datetime import UTC, datetime
from enum import StrEnum

from pydantic import NaiveDatetime

from sqlmodel import Field, Relationship, SQLModel


def utcnow() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


class OrderStatus(StrEnum):
    pending = "pending"  # created, waiting for payment
    paid = "paid"
    processing = "processing"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"


# statuses that count as revenue
PAID_STATUSES = (OrderStatus.paid, OrderStatus.processing, OrderStatus.shipped, OrderStatus.delivered)


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    phone: str = Field(unique=True, index=True)
    full_name: str = ""
    is_admin: bool = False
    created_at: NaiveDatetime = Field(default_factory=utcnow)


class OtpCode(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    phone: str = Field(index=True)
    code_hash: str
    expires_at: NaiveDatetime
    attempts: int = 0
    used: bool = False
    created_at: NaiveDatetime = Field(default_factory=utcnow)


class Category(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    slug: str = Field(unique=True, index=True)
    description: str = ""
    image: str = ""
    sort_order: int = 0

    products: list["Product"] = Relationship(back_populates="category")


class Product(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    slug: str = Field(unique=True, index=True)
    description: str = ""
    price: int  # Toman
    compare_at_price: int | None = None  # original price when on sale
    category_id: int | None = Field(default=None, foreign_key="category.id", index=True)
    is_active: bool = True
    is_featured: bool = False
    sold_count: int = 0
    created_at: NaiveDatetime = Field(default_factory=utcnow)

    category: Category | None = Relationship(back_populates="products")
    images: list["ProductImage"] = Relationship(
        back_populates="product",
        sa_relationship_kwargs={"cascade": "all, delete-orphan", "order_by": "ProductImage.sort_order"},
    )
    variants: list["Variant"] = Relationship(
        back_populates="product",
        sa_relationship_kwargs={"cascade": "all, delete-orphan", "order_by": "Variant.id"},
    )


class ProductImage(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    product_id: int = Field(foreign_key="product.id", index=True)
    url: str
    sort_order: int = 0

    product: Product | None = Relationship(back_populates="images")


class Variant(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    product_id: int = Field(foreign_key="product.id", index=True)
    size: str
    color_name: str
    color_hex: str = "#000000"
    stock: int = 0

    product: Product | None = Relationship(back_populates="variants")


class Order(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    code: str = Field(unique=True, index=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    status: OrderStatus = Field(default=OrderStatus.pending, index=True)
    full_name: str
    phone: str
    province: str
    city: str
    address: str
    postal_code: str
    note: str = ""
    subtotal: int
    shipping: int
    total: int
    created_at: NaiveDatetime = Field(default_factory=utcnow, index=True)
    paid_at: NaiveDatetime | None = None

    items: list["OrderItem"] = Relationship(
        back_populates="order", sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )


class OrderItem(SQLModel, table=True):
    """Snapshot of what was bought; survives later product edits/deletes."""

    id: int | None = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="order.id", index=True)
    product_id: int | None = None
    variant_id: int | None = None
    product_name: str
    product_slug: str
    image: str = ""
    size: str
    color_name: str
    unit_price: int
    quantity: int

    order: Order | None = Relationship(back_populates="items")
