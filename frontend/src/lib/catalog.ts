import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { api, qs } from "./api";
import type { Category, Filters, Paginated, ProductCard, ProductDetail } from "./types";

/**
 * Server-side catalog reads. Cached ('use cache') so pages are prerendered and fast;
 * the admin panel calls /revalidate after edits, which expires the 'catalog' tag.
 */

const EMPTY_PAGE: Paginated<ProductCard> = { items: [], total: 0, page: 1, pages: 1 };

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return api<Category[]>("/api/categories").catch(() => []);
}

export type ProductQuery = {
  category?: string;
  q?: string;
  min_price?: number;
  max_price?: number;
  size?: string[];
  color?: string[];
  on_sale?: boolean;
  featured?: boolean;
  in_stock?: boolean;
  sort?: string;
  page?: number;
  page_size?: number;
};

export async function getProducts(query: ProductQuery = {}): Promise<Paginated<ProductCard>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return api<Paginated<ProductCard>>(`/api/products${qs(query)}`).catch(() => EMPTY_PAGE);
}

export async function getFilters(category?: string): Promise<Filters> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return api<Filters>(`/api/products/filters${qs({ category })}`).catch(() => ({ sizes: [], colors: [], min_price: 0, max_price: 0 }));
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog", `product:${slug}`);
  return api<ProductDetail>(`/api/products/${encodeURIComponent(slug)}`).catch(() => null);
}

export async function getRelated(slug: string): Promise<ProductCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return api<ProductCard[]>(`/api/products/${encodeURIComponent(slug)}/related`).catch(() => []);
}
