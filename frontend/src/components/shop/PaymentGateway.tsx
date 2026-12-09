"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { faNum, toman } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useRequireAuth } from "@/lib/useRequireAuth";

/**
 * Mock payment step. In production replace the "pay" call with a redirect to
 * the bank gateway (Zarinpal / IDPay) and verify on the backend callback.
 */
export function PaymentGateway({ code }: { code: string }) {
  const router = useRouter();
  const { ready, token } = useRequireAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"pay" | "cancel" | null>(null);

  useEffect(() => {
    if (!ready) return;
    api<Order>(`/api/orders/${code}`, { token })
      .then((o) => (o.status === "pending" ? setOrder(o) : router.replace(`/account/orders/${code}`)))
      .catch((e: ApiError) => setError(e.message));
  }, [ready, token, code, router]);

  const act = async (kind: "pay" | "cancel") => {
    setBusy(kind);
    setError("");
    try {
      await api<Order>(`/api/orders/${code}/${kind}`, { method: "POST", token });
      router.replace(`/account/orders/${code}${kind === "pay" ? "?paid=1" : ""}`);
    } catch (e) {
      setError((e as ApiError).message);
      setBusy(null);
    }
  };

  if (error && !order) return <p className="card mx-auto max-w-lg p-8 text-center text-rose">{error}</p>;
  if (!order) return <div className="mx-auto h-96 max-w-lg animate-pulse rounded-3xl bg-bone-200" />;

  return (
    <div className="card mx-auto max-w-lg overflow-hidden">
      <div className="bg-gradient-to-l from-turq-600 to-turq-800 p-8 text-white">
        <p className="flex items-center gap-2 text-sm text-turq-100">
          <ShieldCheck className="size-4" />
          درگاه پرداخت امن (حالت آزمایشی)
        </p>
        <p className="mt-6 text-sm text-turq-100">مبلغ قابل پرداخت</p>
        <p className="mt-1 text-4xl font-black">{toman(order.total)}</p>
        <p className="mt-4 text-sm text-turq-100">
          شماره سفارش: <b dir="ltr">{order.code}</b> · {faNum(order.items.reduce((n, i) => n + i.quantity, 0))} کالا
        </p>
      </div>
      <div className="space-y-4 p-8">
        <p className="rounded-2xl bg-amber-50 p-4 text-sm leading-7 text-amber-800 ring-1 ring-amber-200">
          این یک درگاه آزمایشی است و مبلغی از حساب شما کسر نمی‌شود. برای راه‌اندازی واقعی، درگاه زرین‌پال یا IDPay در بک‌اند متصل می‌شود.
        </p>
        {error && <p className="text-sm text-rose">{error}</p>}
        <button onClick={() => act("pay")} disabled={!!busy} className="btn-primary w-full py-4 text-base">
          {busy === "pay" ? <Loader2 className="size-5 animate-spin" /> : <CreditCard className="size-5" />}
          پرداخت
        </button>
        <button onClick={() => act("cancel")} disabled={!!busy} className="btn-ghost w-full text-rose hover:bg-rose/10 hover:text-rose">
          {busy === "cancel" && <Loader2 className="size-4 animate-spin" />}
          انصراف و لغو سفارش
        </button>
      </div>
    </div>
  );
}
