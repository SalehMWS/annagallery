"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { ArrowRight, Loader2, MapPin, Phone, Printer, StickyNote } from "lucide-react";
import { ApiError } from "@/lib/api";
import { faDateTime, faNum, sizeLabel, STATUS, toman } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { SmartImage } from "@/components/ui/SmartImage";
import { StatusBadge } from "@/components/shop/StatusBadge";
import { OrderTimeline } from "@/components/shop/OrderView";
import { OrderTotals } from "@/components/shop/CartView";
import { useAdminApi } from "./useAdmin";

const NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending: ["paid", "cancelled"],
  paid: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
};

export function AdminOrderDetail({ code }: { code: string }) {
  const { call, revalidate } = useAdminApi();
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    call<Order>(`/api/admin/orders/${code}`)
      .then(setOrder)
      .catch((e: ApiError) => setError(e.message));
  }, [call, code]);

  const setStatus = async (status: OrderStatus) => {
    if (status === "cancelled" && !confirm("سفارش لغو شود؟ موجودی کالاها بازگردانده می‌شود.")) return;
    setBusy(status);
    setError("");
    try {
      setOrder(await call<Order>(`/api/admin/orders/${code}`, { method: "PATCH", body: JSON.stringify({ status }) }));
      await revalidate(); // stock / sold counts changed
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  };

  if (error && !order) return <p className="card p-8 text-rose">{error}</p>;
  if (!order) return <div className="h-96 animate-pulse rounded-3xl bg-bone-200" />;

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="flex items-center gap-1 text-sm text-turq-700 hover:underline print:hidden">
        <ArrowRight className="size-4" />
        همه سفارش‌ها
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">
            سفارش <span dir="ltr">{order.code}</span>
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {faDateTime(order.created_at)}
            {order.paid_at && ` · پرداخت: ${faDateTime(order.paid_at)}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <button onClick={() => window.print()} className="btn-outline py-2 print:hidden">
            <Printer className="size-4" />
            چاپ برچسب
          </button>
        </div>
      </div>

      <div className="card p-6 print:hidden">
        <OrderTimeline status={order.status} />
        {NEXT[order.status] && (
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-bone-100 pt-5">
            <span className="text-sm text-ink-soft">تغییر وضعیت به:</span>
            {NEXT[order.status]!.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                disabled={!!busy}
                className={clsx(s === "cancelled" ? "btn-ghost text-rose hover:bg-rose/10 hover:text-rose" : "btn-primary py-2")}
              >
                {busy === s && <Loader2 className="size-4 animate-spin" />}
                {STATUS[s].label}
              </button>
            ))}
          </div>
        )}
        {error && <p className="mt-3 text-sm text-rose">{error}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          <ul className="divide-y divide-bone-100 px-6">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-bone-200">
                  <SmartImage src={i.image} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{i.product_name}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {i.color_name} · سایز {sizeLabel(i.size)}
                  </p>
                </div>
                <p className="text-sm text-ink-soft">
                  {faNum(i.quantity)} × {faNum(i.unit_price)}
                </p>
                <p className="w-32 text-left font-bold">{toman(i.unit_price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="border-t border-bone-100 bg-bone-50 p-6">
            <OrderTotals subtotal={order.subtotal} shipping={order.shipping} total={order.total} />
          </div>
        </div>
        <div className="card space-y-4 p-6 text-sm leading-7">
          <p className="text-base font-bold">{order.full_name}</p>
          <p className="flex items-center gap-2" dir="ltr">
            <Phone className="size-4 text-turq-600" />
            <a href={`tel:${order.phone}`} className="hover:text-turq-700">
              {order.phone}
            </a>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-1.5 size-4 shrink-0 text-turq-600" />
            <span>
              {order.province}، {order.city}، {order.address}
              <br />
              <span className="text-ink-soft">کد پستی: {faNum(order.postal_code)}</span>
            </span>
          </p>
          {order.note && (
            <p className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-amber-800">
              <StickyNote className="mt-1.5 size-4 shrink-0" />
              {order.note}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
