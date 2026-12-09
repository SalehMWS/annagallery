import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { getCategories, getFilters, getProducts, type ProductQuery } from "@/lib/catalog";
import { GridSkeleton, ProductGrid } from "@/components/shop/ProductCard";
import { MobileFilters, ShopFilters, SortSelect, type ShopParams } from "@/components/shop/ShopFilters";
import { faNum } from "@/lib/format";

export const metadata: Metadata = { title: "فروشگاه", description: "خرید آنلاین پوشاک، کیف و اکسسوری بانوان از آنا گالری" };

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const many = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const int = (v: string | undefined) => (v && /^\d+$/.test(v) ? Number(v) : undefined);

function parse(sp: SP): ShopParams {
  return {
    category: one(sp.category),
    q: one(sp.q),
    sort: one(sp.sort) ?? "newest",
    size: many(sp.size),
    color: many(sp.color),
    min_price: int(one(sp.min_price)),
    max_price: int(one(sp.max_price)),
    on_sale: one(sp.on_sale) === "true",
    in_stock: one(sp.in_stock) === "true",
    featured: one(sp.featured) === "true",
    page: int(one(sp.page)) ?? 1,
  };
}

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ShopContent({ searchParams }: { searchParams: Promise<SP> }) {
  const params = parse(await searchParams);
  const query: ProductQuery = { ...params, page_size: 12 };
  const [categories, filters, data] = await Promise.all([getCategories(), getFilters(params.category), getProducts(query)]);
  const category = categories.find((c) => c.slug === params.category);

  const title = params.q ? `نتایج جستجو برای «${params.q}»` : category ? category.name : params.on_sale ? "حراج و تخفیف‌ها" : params.featured ? "منتخب استایلیست" : "همه محصولات";
  const subtitle = category?.description ?? "پوشاک، کیف و اکسسوری بانوان؛ انتخاب‌شده با سلیقه در آنا گالری";

  return (
    <>
      <section className="border-b border-bone-200 bg-gradient-to-b from-turq-50/70 to-transparent">
        <div className="container-x pt-5 pb-4 lg:py-14">
          <nav className="hidden items-center gap-1.5 text-xs text-ink-soft sm:flex" aria-label="مسیر">
            <Link href="/home" className="hover:text-turq-700">
              خانه
            </Link>
            <ChevronLeft className="size-3" />
            <Link href="/shop" className="hover:text-turq-700">
              فروشگاه
            </Link>
            {category && (
              <>
                <ChevronLeft className="size-3" />
                <span className="text-ink">{category.name}</span>
              </>
            )}
          </nav>
          <h1 className="text-2xl font-black sm:mt-4 sm:text-3xl lg:text-4xl">{title}</h1>
          <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink-soft sm:mt-3 sm:text-base">{subtitle}</p>
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:mt-6 sm:px-0">
            <Link href="/shop" className={!params.category ? "chip chip-active shrink-0" : "chip shrink-0"}>
              همه
            </Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.slug}`} className={c.slug === params.category ? "chip chip-active shrink-0" : "chip shrink-0"}>
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container-x grid gap-10 pb-10 lg:grid-cols-[260px_1fr] lg:pt-10">
        <ShopFilters params={params} filters={filters} />
        <div>
          <div className="sticky top-[4.5rem] z-30 -mx-4 mb-4 flex items-center gap-2 border-b border-bone-200 bg-bone-100/90 px-4 py-2.5 backdrop-blur-xl sm:-mx-6 sm:px-6 md:top-[5.25rem] lg:static lg:mx-0 lg:mb-6 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <MobileFilters params={params} filters={filters} total={data.total} />
            <p className="text-sm text-ink-soft max-lg:hidden">
              <b className="text-ink">{faNum(data.total)}</b> محصول
            </p>
            <div className="ms-auto">
              <SortSelect params={params} />
            </div>
          </div>
          <p className="mb-4 text-xs text-ink-soft lg:hidden">
            <b className="text-ink">{faNum(data.total)}</b> محصول
          </p>
          {data.items.length ? (
            <>
              <ProductGrid products={data.items} priorityCount={4} />
              <Pagination params={params} pages={data.pages} />
            </>
          ) : (
            <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center sm:py-20">
              <SearchX className="size-12 text-turq-400" />
              <p className="text-lg font-bold">محصولی با این مشخصات پیدا نشد</p>
              <p className="text-sm text-ink-soft">فیلترها را تغییر بده یا همه محصولات را ببین</p>
              <Link href="/shop" className="btn-primary mt-3">
                مشاهده همه محصولات
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function pageHref(params: ShopParams, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (k === "page" || v === undefined || v === false || v === "" || (k === "sort" && v === "newest")) continue;
    if (Array.isArray(v)) v.forEach((x) => sp.append(k, x));
    else sp.set(k, String(v));
  }
  if (page > 1) sp.set("page", String(page));
  const s = sp.toString();
  return s ? `/shop?${s}` : "/shop";
}

function Pagination({ params, pages }: { params: ShopParams; pages: number }) {
  if (pages <= 1) return null;
  const cur = params.page;
  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:mt-14" aria-label="صفحه‌بندی">
      <Link
        href={pageHref(params, Math.max(1, cur - 1))}
        aria-disabled={cur <= 1}
        className={`grid size-11 place-items-center rounded-full border border-bone-300 bg-white ${cur <= 1 ? "pointer-events-none opacity-40" : "hover:border-turq-500"}`}
      >
        <ChevronRight className="size-4" />
      </Link>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={pageHref(params, n)}
          className={`grid size-11 place-items-center rounded-full text-sm font-semibold ${n === cur ? "bg-ink text-white" : "border border-bone-300 bg-white hover:border-turq-500"}`}
        >
          {faNum(n)}
        </Link>
      ))}
      <Link
        href={pageHref(params, Math.min(pages, cur + 1))}
        aria-disabled={cur >= pages}
        className={`grid size-11 place-items-center rounded-full border border-bone-300 bg-white ${cur >= pages ? "pointer-events-none opacity-40" : "hover:border-turq-500"}`}
      >
        <ChevronLeft className="size-4" />
      </Link>
    </nav>
  );
}

function ShopSkeleton() {
  return (
    <>
      <div className="border-b border-bone-200 bg-turq-50/50">
        <div className="container-x animate-pulse py-6 lg:py-14">
          <div className="h-3 w-32 rounded bg-bone-300" />
          <div className="mt-5 h-9 w-64 rounded-xl bg-bone-300" />
          <div className="mt-4 h-4 w-96 max-w-full rounded bg-bone-300" />
        </div>
      </div>
      <div className="container-x grid gap-10 py-6 lg:grid-cols-[260px_1fr] lg:py-10">
        <div className="hidden h-96 animate-pulse rounded-3xl bg-bone-200 lg:block" />
        <GridSkeleton n={8} />
      </div>
    </>
  );
}
