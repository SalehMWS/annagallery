from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from .models import OrderStatus


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- auth ----------
class OtpRequest(BaseModel):
    phone: str


class OtpRequestOut(BaseModel):
    sent: bool
    expires_in: int
    dev_code: str | None = None  # only in debug mode


class OtpVerify(BaseModel):
    phone: str
    code: str


class UserOut(ORM):
    id: int
    phone: str
    full_name: str
    is_admin: bool
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserUpdate(BaseModel):
    full_name: str = Field(max_length=80)


# ---------- catalog ----------
class CategoryOut(ORM):
    id: int
    name: str
    slug: str
    description: str
    image: str
    sort_order: int
    product_count: int = 0


class CategoryIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    slug: str | None = None
    description: str = ""
    image: str = ""
    sort_order: int = 0


class ColorOut(BaseModel):
    name: str
    hex: str


class VariantOut(ORM):
    id: int
    size: str
    color_name: str
    color_hex: str
    stock: int


class ProductCard(BaseModel):
    id: int
    name: str
    slug: str
    price: int
    compare_at_price: int | None
    images: list[str]
    category: CategoryOut | None
    colors: list[ColorOut]
    sizes: list[str]
    is_featured: bool
    in_stock: bool
    created_at: datetime


class ProductDetail(ProductCard):
    description: str
    variants: list[VariantOut]
    sold_count: int
    is_active: bool


class ProductPage(BaseModel):
    items: list[ProductCard]
    total: int
    page: int
    page_size: int
    pages: int


class FiltersOut(BaseModel):
    sizes: list[str]
    colors: list[ColorOut]
    min_price: int
    max_price: int


# ---------- orders ----------
class CartLine(BaseModel):
    variant_id: int
    quantity: int = Field(ge=1, le=20)


class ShippingInfo(BaseModel):
    full_name: str = Field(min_length=2, max_length=80)
    phone: str
    province: str = Field(min_length=2, max_length=40)
    city: str = Field(min_length=2, max_length=40)
    address: str = Field(min_length=8, max_length=400)
    postal_code: str
    note: str = Field(default="", max_length=400)


class OrderCreate(ShippingInfo):
    items: list[CartLine] = Field(min_length=1, max_length=50)


class QuoteIn(BaseModel):
    items: list[CartLine] = Field(max_length=50)


class QuoteLine(BaseModel):
    variant_id: int
    available: int
    unit_price: int
    ok: bool


class QuoteOut(BaseModel):
    lines: list[QuoteLine]
    subtotal: int
    shipping: int
    total: int
    free_shipping_over: int


class OrderItemOut(ORM):
    id: int
    product_id: int | None
    variant_id: int | None
    product_name: str
    product_slug: str
    image: str
    size: str
    color_name: str
    unit_price: int
    quantity: int


class OrderOut(ORM):
    id: int
    code: str
    status: OrderStatus
    full_name: str
    phone: str
    province: str
    city: str
    address: str
    postal_code: str
    note: str
    subtotal: int
    shipping: int
    total: int
    created_at: datetime
    paid_at: datetime | None
    items: list[OrderItemOut]


class OrderSummary(ORM):
    id: int
    code: str
    status: OrderStatus
    full_name: str
    total: int
    created_at: datetime
    item_count: int = 0


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderSummaryPage(BaseModel):
    items: list[OrderSummary]
    total: int
    page: int
    pages: int


# ---------- admin ----------
class VariantIn(BaseModel):
    id: int | None = None
    size: str = Field(min_length=1, max_length=10)
    color_name: str = Field(min_length=1, max_length=30)
    color_hex: str = Field(default="#000000", pattern=r"^#[0-9a-fA-F]{6}$")
    stock: int = Field(ge=0, le=100_000)


class ProductIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str | None = None
    description: str = ""
    price: int = Field(gt=0)
    compare_at_price: int | None = Field(default=None, gt=0)
    category_id: int | None = None
    is_active: bool = True
    is_featured: bool = False
    images: list[str] = []
    variants: list[VariantIn] = []


class AdminProductRow(BaseModel):
    id: int
    name: str
    slug: str
    price: int
    compare_at_price: int | None
    image: str
    category: str
    is_active: bool
    is_featured: bool
    total_stock: int
    sold_count: int


class AdminProductPage(BaseModel):
    items: list[AdminProductRow]
    total: int
    page: int
    pages: int


class DayTotal(BaseModel):
    date: str
    total: int
    orders: int


class LowStock(BaseModel):
    product_id: int
    product_name: str
    size: str
    color_name: str
    stock: int


class StatsOut(BaseModel):
    revenue: int
    orders_count: int
    pending_count: int
    products_count: int
    customers_count: int
    sales_by_day: list[DayTotal]
    low_stock: list[LowStock]
    recent_orders: list[OrderSummary]


class CustomerRow(BaseModel):
    id: int
    phone: str
    full_name: str
    is_admin: bool
    created_at: datetime
    orders: int
    spent: int


class CustomerPage(BaseModel):
    items: list[CustomerRow]
    total: int
    page: int
    pages: int
