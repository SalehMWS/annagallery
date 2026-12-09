export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  sort_order: number;
  product_count: number;
};

export type Color = { name: string; hex: string };

export type Variant = {
  id: number;
  size: string;
  color_name: string;
  color_hex: string;
  stock: number;
};

export type ProductCard = {
  id: number;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
  category: Category | null;
  colors: Color[];
  sizes: string[];
  is_featured: boolean;
  in_stock: boolean;
  created_at: string;
};

export type ProductDetail = ProductCard & {
  description: string;
  variants: Variant[];
  sold_count: number;
  is_active: boolean;
};

export type Paginated<T> = { items: T[]; total: number; page: number; pages: number; page_size?: number };

export type Filters = { sizes: string[]; colors: Color[]; min_price: number; max_price: number };

export type User = { id: number; phone: string; full_name: string; is_admin: boolean; created_at: string };

export type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled";

export type OrderItem = {
  id: number;
  product_id: number | null;
  variant_id: number | null;
  product_name: string;
  product_slug: string;
  image: string;
  size: string;
  color_name: string;
  unit_price: number;
  quantity: number;
};

export type Order = {
  id: number;
  code: string;
  status: OrderStatus;
  full_name: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postal_code: string;
  note: string;
  subtotal: number;
  shipping: number;
  total: number;
  created_at: string;
  paid_at: string | null;
  items: OrderItem[];
};

export type OrderSummary = {
  id: number;
  code: string;
  status: OrderStatus;
  full_name: string;
  total: number;
  created_at: string;
  item_count: number;
};

export type Quote = {
  lines: { variant_id: number; available: number; unit_price: number; ok: boolean }[];
  subtotal: number;
  shipping: number;
  total: number;
  free_shipping_over: number;
};

export type Stats = {
  revenue: number;
  orders_count: number;
  pending_count: number;
  products_count: number;
  customers_count: number;
  sales_by_day: { date: string; total: number; orders: number }[];
  low_stock: { product_id: number; product_name: string; size: string; color_name: string; stock: number }[];
  recent_orders: OrderSummary[];
};

export type AdminProductRow = {
  id: number;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  image: string;
  category: string;
  is_active: boolean;
  is_featured: boolean;
  total_stock: number;
  sold_count: number;
};

export type Customer = {
  id: number;
  phone: string;
  full_name: string;
  is_admin: boolean;
  created_at: string;
  orders: number;
  spent: number;
};
