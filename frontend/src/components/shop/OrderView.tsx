"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { ArrowRight, Check, CircleCheckBig, CreditCard, PackageCheck, Truck, Home, Clock } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { faDateTime, faNum, sizeLabel, toman } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { SmartImage } from "@/components/ui/SmartImage";
import { StatusBadge } from "./StatusBadge";
import { OrderTotals } from "./CartView";

const FLOW: { key: OrderStatus; label: string; icon: typeof Check }[] = [
  { key: "pending", label: "ثبت سفارش", icon: Clock },
  { key: "paid", label: "پرداخت", icon: CreditCard },
  { key: "processing", label: "آماده‌سازی", icon: PackageCheck },
  { key: "shipped", label: "ارسال", icon: Truck },
  { key: "delivered", label: "تحویل", icon: Home },
];

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") return <p className="rounded-2xl bg-rose/10 p-4 text-sm font-semibold text-rose">این سفارش لغو شده است.</p>;
  const idx = FLOW.findIndex((f) => f.key === status);
  return (
    <ol className="flex items-start">
      {FLOW.map((f, i) => {
        const done = i <= idx;
        const Icon = done && i < idx ? Check : f.icon;
        return (
          <li key={f.key} className="flex flex-1 flex-col items-center gap-2 text-center last:flex-none sm:last:flex-1">
            <div className="flex w-full items-center">
              <span className={clsx("h-0.5 flex-1", i === 0 ? "invisible" : i <= idx ? "bg-turq-500" : "bg-bone-300")} />
              <span className={clsx("grid size-10 shrink-0 place-items-center rounded-full", done ? "bg-turq-600 text-white" : "bg-bone-200 text-ink-soft")}>
                <Icon className="size-4" />
              </span>
              <span className={clsx("h-0.5 flex-1", i === FLOW.length - 1 ? "invisible" : i < idx ? "bg-turq-500" : "bg-bone-300")} />
            </div>
            <span className={clsx("text-xs", done ? "font-bold" : "text-ink-soft")}>{f.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderView({ code }: { code: string }) {
  const { ready, token } = useRequireAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const justPaid = useSearchParams().has("paid");

  useEffect(() => {
    if (!ready) return;
    api<Order>(`/api/orders/${code}`, { token })
      .then(setOrder)
      .catch((e: ApiError) => setError(e.message));
  }, [ready, token, code]);

  if (error) return <p className="card p-10 text-center text-rose">{error}</p>;
  if (!order) return <div className="h-96 animate-pulse rounded-3xl bg-bone-200" />;

  return (
    <div className="space-y-6">
      {justPaid && order.status === "paid" && (
        <div className="flex animate-fade-up items-center gap-4 rounded-3xl bg-turq-600 p-6 text-white shadow-soft">
          <CircleCheckBig className="size-10 shrink-0" />
          <div>
            <p className="text-lg font-black">پرداخت با موفقیت انجام شد!</p>
            <p className="mt-1 text-sm text-turq-100">از خریدت ممنونیم. سفارش شما به‌زودی از کرمان ارسال می‌شود.</p>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/account" className="flex items-center gap-1 text-sm text-turq-700 hover:underline">
            <ArrowRight className="size-4" />
            سفارش‌های من
          </Link>
          <h1 className="mt-2 text-2xl font-black">
            سفارش <span dir="ltr">{order.code}</span>
          </h1>
          <p className="mt-1 text-sm text-ink-soft">ثبت‌شده در {faDateTime(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          {order.status === "pending" && (
            <Link href={`/checkout/pay/${order.code}`} className="btn-primary">
              <CreditCard className="size-4" />
              پرداخت
            </Link>
          )}
        </div>
      </div>

      <div className="card p-6 sm:p-8">
        <OrderTimeline status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <ul className="card divide-y divide-bone-200 px-6">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 py-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-bone-200">
                <SmartImage src={i.image} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div className="flex-1">
                <Link href={`/product/${i.product_slug}`} className="font-semibold hover:text-turq-700">
                  {i.product_name}
                </Link>
                <p className="mt-1 text-xs text-ink-soft">
                  {i.color_name} · سایز {sizeLabel(i.size)} · {faNum(i.quantity)} عدد
                </p>
              </div>
              <p className="font-bold">{toman(i.unit_price * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-6">
          <div className="card p-6">
            <OrderTotals subtotal={order.subtotal} shipping={order.shipping} total={order.total} />
          </div>
          <div className="card p-6 text-sm leading-7">
            <p className="mb-2 font-bold">ارسال به</p>
            <p>{order.full_name}</p>
            <p className="text-ink-soft">
              {order.province}، {order.city}، {order.address}
            </p>
            <p className="text-ink-soft">کد پستی: {faNum(order.postal_code)}</p>
            <p className="text-ink-soft" dir="ltr">
              {faNum(order.phone)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
