"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Check, Loader2, SlidersHorizontal, X } from "lucide-react";
import clsx from "clsx";
import type { Filters } from "@/lib/types";
import { faNum, sizeLabel } from "@/lib/format";

export type ShopParams = {
  category?: string;
  q?: string;
  sort: string;
  size: string[];
  color: string[];
  min_price?: number;
  max_price?: number;
  on_sale: boolean;
  in_stock: boolean;
  featured: boolean;
  page: number;
};

const PRICE_RANGES: { label: string; min?: number; max?: number }[] = [
  { label: "زیر ۱ میلیون", max: 1_000_000 },
  { label: "۱ تا ۲ میلیون", min: 1_000_000, max: 2_000_000 },
  { label: "۲ تا ۴ میلیون", min: 2_000_000, max: 4_000_000 },
  { label: "بالای ۴ میلیون", min: 4_000_000 },
];

export const SORTS = [
  { value: "newest", label: "جدیدترین" },
  { value: "popular", label: "پرفروش‌ترین" },
  { value: "price_asc", label: "ارزان‌ترین" },
  { value: "price_desc", label: "گران‌ترین" },
  { value: "discount", label: "بیشترین تخفیف" },
];

function toUrl(p: ShopParams) {
  const sp = new URLSearchParams();
  if (p.category) sp.set("category", p.category);
  if (p.q) sp.set("q", p.q);
  if (p.sort && p.sort !== "newest") sp.set("sort", p.sort);
  p.size.forEach((s) => sp.append("size", s));
  p.color.forEach((c) => sp.append("color", c));
  if (p.min_price !== undefined) sp.set("min_price", String(p.min_price));
  if (p.max_price !== undefined) sp.set("max_price", String(p.max_price));
  if (p.on_sale) sp.set("on_sale", "true");
  if (p.in_stock) sp.set("in_stock", "true");
  if (p.featured) sp.set("featured", "true");
  const s = sp.toString();
  return s ? `/shop?${s}` : "/shop";
}

function useNavigate() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return { pending, go: (p: ShopParams) => start(() => router.push(toUrl({ ...p, page: 1 }), { scroll: false })) };
}

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function SortSelect({ params }: { params: ShopParams }) {
  const { go, pending } = useNavigate();
  return (
    <label className="flex items-center gap-2 text-sm">
      {pending && <Loader2 className="size-4 animate-spin text-turq-600" />}
      <span className="hidden text-ink-soft sm:inline">مرتب‌سازی:</span>
      <select
        value={params.sort}
        onChange={(e) => go({ ...params, sort: e.target.value })}
        className="h-10 rounded-full border border-bone-300 bg-white pr-4 pl-8 text-sm font-medium focus:border-turq-500 focus:outline-none"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}

const activeCountOf = (params: ShopParams) =>
  params.size.length + params.color.length + (params.min_price !== undefined || params.max_price !== undefined ? 1 : 0) + (params.on_sale ? 1 : 0) + (params.in_stock ? 1 : 0);

function FilterPanel({ params, filters }: { params: ShopParams; filters: Filters }) {
  const { go, pending } = useNavigate();
  const activeCount = activeCountOf(params);
  return (
    <div className={clsx("space-y-8 transition", pending && "opacity-60")}>
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <SlidersHorizontal className="size-4 text-turq-600" />
          فیلترها
          {pending && <Loader2 className="size-4 animate-spin text-turq-600" />}
        </h2>
        {activeCount > 0 && (
          <button
            onClick={() => go({ ...params, size: [], color: [], min_price: undefined, max_price: undefined, on_sale: false, in_stock: false })}
            className="text-xs font-semibold text-rose hover:underline"
          >
            حذف همه
          </button>
        )}
      </div>

      <div className="space-y-3">
        <Toggle label="فقط کالاهای موجود" checked={params.in_stock} onChange={(v) => go({ ...params, in_stock: v })} />
        <Toggle label="فقط تخفیف‌دارها" checked={params.on_sale} onChange={(v) => go({ ...params, on_sale: v })} />
      </div>

      {filters.sizes.length > 0 && (
        <Group title="سایز">
          <div className="flex flex-wrap gap-2">
            {filters.sizes.map((s) => (
              <button
                key={s}
                onClick={() => go({ ...params, size: toggle(params.size, s) })}
                className={clsx(
                  "min-w-11 rounded-xl border px-3 py-2 text-sm font-semibold transition",
                  params.size.includes(s) ? "border-ink bg-ink text-white" : "border-bone-300 bg-white hover:border-turq-500",
                )}
              >
                {sizeLabel(s)}
              </button>
            ))}
          </div>
        </Group>
      )}

      {filters.colors.length > 0 && (
        <Group title="رنگ">
          <div className="grid grid-cols-2 gap-2">
            {filters.colors.map((c) => {
              const on = params.color.includes(c.name);
              return (
                <button
                  key={c.name}
                  onClick={() => go({ ...params, color: toggle(params.color, c.name) })}
                  className={clsx(
                    "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-sm transition",
                    on ? "border-turq-600 bg-turq-50 text-turq-800" : "border-transparent hover:bg-white",
                  )}
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full ring-1 ring-ink/15" style={{ background: c.hex }}>
                    {on && <Check className="size-3 text-white mix-blend-difference" />}
                  </span>
                  {c.name}
                </button>
              );
            })}
          </div>
        </Group>
      )}

      <Group title="محدوده قیمت">
        <div className="flex flex-col gap-1.5">
          {PRICE_RANGES.map((r) => {
            const on = params.min_price === r.min && params.max_price === r.max;
            return (
              <button
                key={r.label}
                onClick={() => go({ ...params, min_price: on ? undefined : r.min, max_price: on ? undefined : r.max })}
                className={clsx(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-right text-sm transition",
                  on ? "bg-turq-50 font-semibold text-turq-800" : "hover:bg-white",
                )}
              >
                <span className={clsx("grid size-4 place-items-center rounded-full border-2", on ? "border-turq-600" : "border-bone-400")}>
                  {on && <span className="size-1.5 rounded-full bg-turq-600" />}
                </span>
                {r.label} تومان
              </button>
            );
          })}
        </div>
      </Group>
    </div>
  );

}

/** Desktop sidebar. */
export function ShopFilters({ params, filters }: { params: ShopParams; filters: Filters }) {
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-28">
        <FilterPanel params={params} filters={filters} />
      </div>
    </aside>
  );
}

/** Phones & tablets: button that opens a bottom sheet. */
export function MobileFilters({ params, filters, total }: { params: ShopParams; filters: Filters; total: number }) {
  const [open, setOpen] = useState(false);
  const activeCount = activeCountOf(params);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex h-10 items-center gap-2 rounded-full border border-bone-300 bg-white px-4 text-sm font-semibold transition active:scale-95 lg:hidden"
      >
        <SlidersHorizontal className="size-4 text-turq-600" />
        فیلتر
        {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-turq-600 text-[11px] text-white">{faNum(activeCount)}</span>}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] animate-fade-in bg-ink/40 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
          <div
            className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] animate-sheet-up flex-col rounded-t-[2rem] bg-bone-50 md:inset-x-auto md:right-1/2 md:w-[32rem] md:translate-x-1/2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-3">
              <span className="w-10" />
              <span className="h-1.5 w-12 rounded-full bg-bone-300" />
              <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-bone-200" aria-label="بستن">
                <X className="size-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 pt-2 pb-6">
              <FilterPanel params={params} filters={filters} />
            </div>
            <div className="border-t border-bone-200 bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <button onClick={() => setOpen(false)} className="btn-primary w-full py-3.5">
                مشاهده {faNum(total)} محصول
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-bold text-ink">{title}</h3>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className="flex w-full items-center justify-between text-sm" role="switch" aria-checked={checked}>
      {label}
      <span className={clsx("relative h-6 w-11 rounded-full transition", checked ? "bg-turq-600" : "bg-bone-300")}>
        <span className={clsx("absolute top-1 size-4 rounded-full bg-white shadow transition-all", checked ? "right-6" : "right-1")} />
      </span>
    </button>
  );
}
