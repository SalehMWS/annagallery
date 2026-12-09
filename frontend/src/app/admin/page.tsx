"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Banknote, PackageOpen, ShoppingCart, Users, Shirt } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { useAdminApi } from "@/components/admin/useAdmin";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { faNum, toman } from "@/lib/format";
import type { Stats } from "@/lib/types";

const short = (n: number) =>
  n >= 1_000_000_000 ? `${faNum(+(n / 1_000_000_000).toFixed(1))} میلیارد` : n >= 1_000_000 ? `${faNum(+(n / 1_000_000).toFixed(1))} میلیون` : faNum(n);

export default function Dashboard() {
  const { call } = useAdminApi();
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    call<Stats>("/api/admin/stats").then(setS).catch(() => {});
  }, [call]);

  if (!s) return <div className="h-96 animate-pulse rounded-3xl bg-bone-200" />;
  const max = Math.max(1, ...s.sales_by_day.map((d) => d.total));
  const last14 = s.sales_by_day.reduce((n, d) => n + d.total, 0);

  return (
    <>
      <PageHeader title="داشبورد" subtitle="نمای کلی فروشگاه آنا گالری" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat icon={Banknote} label="درآمد کل (تومان)" value={short(s.revenue)} accent />
        <Stat icon={ShoppingCart} label="کل سفارش‌ها" value={faNum(s.orders_count)} />
        <Stat icon={PackageOpen} label="در انتظار ارسال" value={faNum(s.pending_count)} href="/admin/orders?status=paid" />
        <Stat icon={Shirt} label="محصولات" value={faNum(s.products_count)} />
        <Stat icon={Users} label="مشتریان" value={faNum(s.customers_count)} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="card p-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-bold">فروش ۱۴ روز اخیر</h2>
              <p className="mt-1 text-sm text-ink-soft">{toman(last14)}</p>
            </div>
          </div>
          <div className="mt-8 flex h-56 items-end gap-2" dir="ltr">
            {s.sales_by_day.map((d) => (
              <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end">
                <div
                  className="rounded-t-lg bg-gradient-to-t from-turq-600 to-turq-400 transition group-hover:from-turq-700"
                  style={{ height: `${Math.max(2, (d.total / max) * 100)}%`, opacity: d.total ? 1 : 0.25 }}
                />
                <div className="pointer-events-none absolute -top-12 left-1/2 z-10 hidden -translate-x-1/2 rounded-xl bg-ink px-3 py-1.5 text-center text-[11px] whitespace-nowrap text-white group-hover:block" dir="rtl">
                  {toman(d.total)}
                  <br />
                  {faNum(d.orders)} سفارش
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2 text-center text-[10px] text-ink-soft" dir="ltr">
            {s.sales_by_day.map((d, i) => (
              <span key={d.date} className="flex-1">
                {i % 2 === 0 ? new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "short" }).format(new Date(d.date)) : ""}
              </span>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="flex items-center gap-2 font-bold">
            <AlertTriangle className="size-4 text-amber-500" />
            موجودی رو به اتمام
          </h2>
          {s.low_stock.length === 0 ? (
            <p className="mt-6 text-sm text-ink-soft">همه محصولات موجودی کافی دارند.</p>
          ) : (
            <ul className="mt-4 divide-y divide-bone-100">
              {s.low_stock.map((l, i) => (
                <li key={i}>
                  <Link href={`/admin/products/${l.product_id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-turq-700">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{l.product_name}</span>
                      <span className="text-xs text-ink-soft">
                        {l.color_name} · {l.size === "FREE" ? "فری‌سایز" : l.size}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${l.stock === 0 ? "bg-rose/10 text-rose" : "bg-amber-50 text-amber-700"}`}>
                      {l.stock === 0 ? "تمام شد" : `${faNum(l.stock)} عدد`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between p-6">
          <h2 className="font-bold">آخرین سفارش‌ها</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-turq-700">
            همه سفارش‌ها
          </Link>
        </div>
        <OrdersTable orders={s.recent_orders} />
      </section>
    </>
  );
}

function Stat({ icon: Icon, label, value, accent, href }: { icon: typeof Users; label: string; value: string; accent?: boolean; href?: string }) {
  const body = (
    <div className={`h-full rounded-3xl p-5 ${accent ? "bg-turq-700 text-white shadow-soft" : "card"}`}>
      <span className={`grid size-10 place-items-center rounded-2xl ${accent ? "bg-white/15" : "bg-turq-50 text-turq-600"}`}>
        <Icon className="size-5" />
      </span>
      <p className={`mt-4 text-2xl font-black ${accent ? "" : "text-ink"}`}>{value}</p>
      <p className={`mt-1 text-xs ${accent ? "text-turq-100" : "text-ink-soft"}`}>{label}</p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}
