"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { faNum, sizeLabel, toLatinDigits } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { cartSubtotal, useCart } from "@/store/cart";
import { SmartImage } from "@/components/ui/SmartImage";
import { OrderTotals, estimateShipping } from "./CartView";
import { useQuote } from "./useQuote";

export const PROVINCES = [
  "کرمان", "تهران", "اصفهان", "فارس", "خراسان رضوی", "یزد", "هرمزگان", "سیستان و بلوچستان", "آذربایجان شرقی", "آذربایجان غربی",
  "اردبیل", "البرز", "ایلام", "بوشهر", "چهارمحال و بختیاری", "خراسان جنوبی", "خراسان شمالی", "خوزستان", "زنجان", "سمنان",
  "قزوین", "قم", "کردستان", "کرمانشاه", "کهگیلویه و بویراحمد", "گلستان", "گیلان", "لرستان", "مازندران", "مرکزی", "همدان",
];

export function CheckoutForm() {
  const router = useRouter();
  const { ready, token, user } = useRequireAuth();
  const { items, clear } = useCart();
  const quote = useQuote();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-bone-200" />;

  if (!items.length)
    return (
      <div className="card px-6 py-16 text-center">
        <p className="text-lg font-bold">سبد خرید شما خالی است.</p>
        <Link href="/shop" className="btn-primary mt-6">
          رفتن به فروشگاه
        </Link>
      </div>
    );

  const subtotal = cartSubtotal(items);
  const shipping = quote?.shipping ?? estimateShipping(subtotal);

  const submit = async (form: FormData) => {
    setError("");
    setLoading(true);
    const body = {
      full_name: String(form.get("full_name") ?? ""),
      phone: toLatinDigits(String(form.get("phone") ?? "")),
      province: String(form.get("province") ?? ""),
      city: String(form.get("city") ?? ""),
      address: String(form.get("address") ?? ""),
      postal_code: toLatinDigits(String(form.get("postal_code") ?? "")),
      note: String(form.get("note") ?? ""),
      items: items.map((i) => ({ variant_id: i.variantId, quantity: i.qty })),
    };
    try {
      const order = await api<Order>("/api/orders", { method: "POST", token, body: JSON.stringify(body) });
      clear();
      router.push(`/checkout/pay/${order.code}`);
    } catch (e) {
      setError((e as ApiError).message);
      setLoading(false);
    }
  };

  return (
    <form action={submit} className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="card p-6 sm:p-8">
        <h1 className="text-xl font-black">اطلاعات گیرنده و آدرس</h1>
        <p className="mt-1 text-sm text-ink-soft">سفارش از کرمان برای شما ارسال می‌شود.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <Field label="نام و نام خانوادگی" name="full_name" defaultValue={user?.full_name} required minLength={2} autoComplete="name" />
          <Field label="شماره موبایل گیرنده" name="phone" defaultValue={user?.phone} required dir="ltr" inputMode="tel" autoComplete="tel" />
          <div>
            <label className="label" htmlFor="province">
              استان
            </label>
            <select id="province" name="province" className="input" defaultValue="کرمان" required>
              {PROVINCES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <Field label="شهر" name="city" required minLength={2} defaultValue="کرمان" />
          <div className="sm:col-span-2">
            <label className="label" htmlFor="address">
              آدرس کامل پستی
            </label>
            <textarea id="address" name="address" rows={3} required minLength={8} className="input resize-none" placeholder="خیابان، کوچه، پلاک، واحد" />
          </div>
          <Field label="کد پستی ۱۰ رقمی" name="postal_code" required dir="ltr" inputMode="numeric" pattern="[0-9۰-۹]{10}" title="کد پستی باید ۱۰ رقم باشد" />
          <Field label="توضیحات (اختیاری)" name="note" placeholder="مثلاً: زنگ واحد ۳ را بزنید" />
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <h2 className="mb-4 font-bold">سفارش شما ({faNum(items.length)} کالا)</h2>
          <ul className="mb-5 max-h-64 space-y-3 overflow-y-auto">
            {items.map((i) => (
              <li key={i.variantId} className="flex items-center gap-3">
                <div className="relative h-16 w-13 shrink-0 overflow-hidden rounded-xl bg-bone-200">
                  <SmartImage src={i.image} alt="" fill sizes="52px" className="object-cover" />
                  <span className="absolute -top-0 -left-0 grid size-5 place-items-center rounded-br-lg bg-ink text-[10px] font-bold text-white">{faNum(i.qty)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{i.name}</p>
                  <p className="text-xs text-ink-soft">
                    {i.colorName} · {sizeLabel(i.size)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <OrderTotals subtotal={subtotal} shipping={shipping} total={subtotal + shipping} />
          {error && <p className="mt-4 rounded-xl bg-rose/10 p-3 text-sm text-rose">{error}</p>}
          <button disabled={loading} className="btn-primary mt-6 w-full py-4 text-base">
            {loading ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
            ثبت سفارش و پرداخت
          </button>
        </div>
      </aside>
    </form>
  );
}

function Field({ label, name, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input id={name} name={name} className="input" {...rest} />
    </div>
  );
}
