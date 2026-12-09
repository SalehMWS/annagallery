"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { cartSubtotal, useCart } from "@/store/cart";
import { faNum, sizeLabel, toman } from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { SmartImage } from "@/components/ui/SmartImage";

export const FREE_SHIPPING_OVER = 3_000_000;

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100);
  const left = FREE_SHIPPING_OVER - subtotal;
  return (
    <div className="rounded-2xl bg-turq-50 p-4">
      <p className="flex items-center gap-2 text-sm text-turq-800">
        <Truck className="size-4 shrink-0" />
        {left > 0 ? (
          <span>
            فقط <b>{toman(left)}</b> تا ارسال رایگان
          </span>
        ) : (
          <span className="font-semibold">ارسال سفارش شما رایگان است 🎉</span>
        )}
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-turq-100">
        <div className="h-full rounded-full bg-gradient-to-l from-turq-400 to-turq-600 transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const mounted = useMounted();
  const { items, open, setOpen, setQty, remove } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  if (!mounted || !open) return null;
  const subtotal = cartSubtotal(items);

  return (
    <div className="fixed inset-0 z-[60] animate-fade-in bg-ink/40 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <aside
        className="absolute inset-x-0 bottom-0 flex max-h-[90dvh] animate-sheet-up flex-col rounded-t-[2rem] bg-bone-50 shadow-soft md:inset-x-auto md:inset-y-0 md:left-0 md:max-h-none md:w-full md:max-w-md md:animate-slide-in md:rounded-none"
        onClick={(e) => e.stopPropagation()}
        aria-label="سبد خرید"
      >
        <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-bone-300 md:hidden" />
        <div className="flex items-center justify-between border-b border-bone-200 px-5 py-3 md:px-6 md:py-5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShoppingBag className="size-5 text-turq-600" />
            سبد خرید
            {items.length > 0 && <span className="text-sm font-normal text-ink-soft">({faNum(items.length)} کالا)</span>}
          </h2>
          <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-bone-200" aria-label="بستن">
            <X className="size-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 pb-[calc(2rem+env(safe-area-inset-bottom))] text-center">
            <div className="grid size-24 place-items-center rounded-full bg-turq-50">
              <ShoppingBag className="size-10 text-turq-500" />
            </div>
            <p className="text-lg font-semibold">سبد خریدت خالیه!</p>
            <p className="text-sm text-ink-soft">یه سر به جدیدترین‌های آنا گالری بزن</p>
            <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary mt-2">
              شروع خرید
            </Link>
          </div>
        ) : (
          <>
            <div className="px-5 pt-4 md:px-6 md:pt-5">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-bone-200 overflow-y-auto overscroll-contain px-5 md:px-6">
              {items.map((i) => (
                <li key={i.variantId} className="flex gap-3 py-4 md:gap-4 md:py-5">
                  <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="relative h-24 w-19 md:h-28 md:w-22 shrink-0 overflow-hidden rounded-2xl bg-bone-200">
                    <SmartImage src={i.image} alt={i.name} fill sizes="88px" className="object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="font-semibold leading-6 hover:text-turq-700">
                        {i.name}
                      </Link>
                      <button onClick={() => remove(i.variantId)} className="text-ink-soft/60 transition hover:text-rose" aria-label="حذف">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <p className="mt-1 flex items-center gap-2 text-xs text-ink-soft">
                      <span className="size-3 rounded-full ring-1 ring-ink/10" style={{ background: i.colorHex }} />
                      {i.colorName} · سایز {sizeLabel(i.size)}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <QtyStepper value={i.qty} max={i.maxStock} onChange={(q) => setQty(i.variantId, q)} />
                      <span className="text-sm font-bold">{toman(i.price * i.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-bone-200 bg-white px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:space-y-4 md:px-6 md:py-5">
              <div className="flex items-center justify-between">
                <span className="text-ink-soft">جمع سبد خرید</span>
                <span className="text-lg font-black">{toman(subtotal)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/cart" onClick={() => setOpen(false)} className="btn-outline">
                  مشاهده سبد
                </Link>
                <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary">
                  تکمیل خرید
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
