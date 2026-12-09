"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import { cartSubtotal, useCart } from "@/store/cart";
import { useMounted } from "@/lib/hooks";
import { sizeLabel, toman } from "@/lib/format";
import { SmartImage } from "@/components/ui/SmartImage";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { FreeShippingBar, FREE_SHIPPING_OVER } from "@/components/layout/CartDrawer";
import { useQuote } from "./useQuote";

export function OrderTotals({ subtotal, shipping, total }: { subtotal: number; shipping: number; total: number }) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-ink-soft">جمع کالاها</dt>
        <dd className="font-semibold">{toman(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-ink-soft">هزینه ارسال</dt>
        <dd className="font-semibold">{shipping === 0 ? <span className="text-turq-600">رایگان</span> : toman(shipping)}</dd>
      </div>
      <div className="flex justify-between border-t border-dashed border-bone-300 pt-4 text-base">
        <dt className="font-bold">مبلغ قابل پرداخت</dt>
        <dd className="text-lg font-black text-turq-700">{toman(total)}</dd>
      </div>
    </dl>
  );
}

export const estimateShipping = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : 70_000);

export function CartView() {
  const mounted = useMounted();
  const { items, setQty, remove } = useCart();
  const quote = useQuote();

  if (!mounted) return <div className="mt-8 h-64 animate-pulse rounded-3xl bg-bone-200" />;

  if (!items.length)
    return (
      <div className="card mt-8 flex flex-col items-center gap-4 px-6 py-20 text-center">
        <div className="grid size-24 place-items-center rounded-full bg-turq-50">
          <ShoppingBag className="size-10 text-turq-500" />
        </div>
        <p className="text-xl font-bold">سبد خریدت خالیه!</p>
        <p className="text-ink-soft">کلی انتخاب قشنگ منتظرته</p>
        <Link href="/shop" className="btn-primary mt-2">
          رفتن به فروشگاه
        </Link>
      </div>
    );

  const subtotal = cartSubtotal(items);
  const shipping = quote?.shipping ?? estimateShipping(subtotal);
  const problems = quote?.lines.filter((l) => !l.ok) ?? [];

  return (
    <div className="mt-5 grid gap-5 pb-20 sm:mt-8 sm:gap-8 md:pb-0 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        {problems.length > 0 && (
          <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            موجودی برخی کالاها تغییر کرده است؛ تعداد آن‌ها را اصلاح یا از سبد حذف کنید
          </div>
        )}
        <ul className="card divide-y divide-bone-200 px-4 sm:px-5">
          {items.map((i) => {
            const line = quote?.lines.find((l) => l.variant_id === i.variantId);
            const soldOut = line && line.available === 0;
            return (
              <li key={i.variantId} className="flex gap-3 py-4 sm:gap-4 sm:py-5">
                <Link href={`/product/${i.slug}`} className="relative h-28 w-22 sm:h-32 sm:w-26 shrink-0 overflow-hidden rounded-2xl bg-bone-200">
                  <SmartImage src={i.image} alt={i.name} fill sizes="104px" className="object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/product/${i.slug}`} className="text-sm font-bold hover:text-turq-700 sm:text-base">
                        {i.name}
                      </Link>
                      <p className="mt-1.5 flex items-center gap-2 text-xs text-ink-soft sm:text-sm">
                        <span className="size-3.5 rounded-full ring-1 ring-ink/10" style={{ background: i.colorHex }} />
                        {i.colorName} · سایز {sizeLabel(i.size)}
                      </p>
                      {soldOut && <p className="mt-2 text-xs font-semibold text-rose">این کالا ناموجود شده است</p>}
                    </div>
                    <button onClick={() => remove(i.variantId)} className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-rose/10 hover:text-rose" aria-label="حذف">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    {soldOut ? <span /> : <QtyStepper value={i.qty} max={i.maxStock} onChange={(q) => setQty(i.variantId, q)} />}
                    <span className="text-sm font-black sm:text-base">{toman(i.price * i.qty)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <FreeShippingBar subtotal={subtotal} />
        <div className="card p-5 sm:p-6">
          <h2 className="mb-5 font-bold">خلاصه سفارش</h2>
          <OrderTotals subtotal={subtotal} shipping={shipping} total={subtotal + shipping} />
          <Link href="/checkout" aria-disabled={problems.length > 0} className={`btn-primary mt-6 w-full py-4 ${problems.length ? "pointer-events-none opacity-50" : ""}`}>
            ادامه و ثبت سفارش
            <ArrowLeft className="size-4" />
          </Link>
          <Link href="/shop" className="btn-ghost mt-2 w-full">
            ادامه خرید
          </Link>
        </div>
      </aside>

      {/* phones: checkout bar above the tab bar */}
      <div className="fixed inset-x-0 bottom-[calc(3.9rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 border-t border-bone-200 bg-white/95 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="shrink-0">
          <p className="text-[11px] text-ink-soft">مبلغ قابل پرداخت</p>
          <p className="font-black">{toman(subtotal + shipping)}</p>
        </div>
        <Link href="/checkout" aria-disabled={problems.length > 0} className={`btn-primary flex-1 py-3.5 ${problems.length ? "pointer-events-none opacity-50" : ""}`}>
          ادامه و ثبت سفارش
          <ArrowLeft className="size-4" />
        </Link>
      </div>
    </div>
  );
}
