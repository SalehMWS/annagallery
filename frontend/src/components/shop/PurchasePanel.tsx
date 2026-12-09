"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Check, ShoppingBag } from "lucide-react";
import { api } from "@/lib/api";
import { faNum, sizeLabel, toman } from "@/lib/format";
import type { ProductDetail, Variant } from "@/lib/types";
import { useCart } from "@/store/cart";
import { QtyStepper } from "@/components/ui/QtyStepper";

export function PurchasePanel({ product }: { product: ProductDetail }) {
  const add = useCart((s) => s.add);
  // page data is cached; refresh stock live so customers see real availability
  const [variants, setVariants] = useState<Variant[]>(product.variants);
  useEffect(() => {
    let alive = true;
    api<ProductDetail>(`/api/products/${encodeURIComponent(product.slug)}`)
      .then((p) => alive && setVariants(p.variants))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [product.slug]);

  const colors = useMemo(() => {
    const m = new Map<string, { name: string; hex: string; stock: number }>();
    for (const v of variants) {
      const c = m.get(v.color_name) ?? { name: v.color_name, hex: v.color_hex, stock: 0 };
      c.stock += v.stock;
      m.set(v.color_name, c);
    }
    return [...m.values()];
  }, [variants]);

  const [color, setColor] = useState(() => (colors.find((c) => c.stock > 0) ?? colors[0])?.name ?? "");
  const sizes = variants.filter((v) => v.color_name === color);
  const [size, setSize] = useState<string | null>(() => {
    const avail = product.variants.filter((v) => v.color_name === color && v.stock > 0);
    return avail.length === 1 || product.variants.every((v) => v.size === "FREE") ? (avail[0]?.size ?? null) : null;
  });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const variant = sizes.find((v) => v.size === size);

  const pickColor = (name: string) => {
    setColor(name);
    const avail = variants.filter((v) => v.color_name === name && v.stock > 0);
    setSize((cur) => (avail.some((v) => v.size === cur) ? cur : avail.length === 1 ? avail[0].size : null));
    setQty(1);
  };

  const addToCart = () => {
    if (!variant || variant.stock < 1) return;
    add({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] ?? "",
      price: product.price,
      size: variant.size,
      colorName: variant.color_name,
      colorHex: variant.color_hex,
      qty,
      maxStock: variant.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mt-6 space-y-6 sm:mt-8 sm:space-y-7">
      <div>
        <p className="mb-3 text-sm font-bold">
          رنگ: <span className="font-normal text-ink-soft">{color}</span>
        </p>
        <div className="flex flex-wrap gap-3">
          {colors.map((c) => (
            <button
              key={c.name}
              onClick={() => pickColor(c.name)}
              title={c.name}
              aria-label={c.name}
              className={clsx(
                "relative size-11 rounded-full ring-offset-2 ring-offset-bone-100 transition",
                c.name === color ? "ring-2 ring-turq-600" : "ring-1 ring-ink/10 hover:ring-turq-300",
                c.stock === 0 && "opacity-40",
              )}
              style={{ background: c.hex }}
            >
              {c.stock === 0 && <span className="absolute inset-0 m-auto h-0.5 w-full rotate-45 bg-ink/60" />}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold">انتخاب سایز</p>
          {variant && variant.stock > 0 && variant.stock <= 3 && (
            <p className="text-xs font-semibold text-rose">فقط {faNum(variant.stock)} عدد باقی مانده</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {sizes.map((v) => (
            <button
              key={v.id}
              disabled={v.stock === 0}
              onClick={() => {
                setSize(v.size);
                setQty(1);
              }}
              className={clsx(
                "relative min-w-14 rounded-2xl border px-4 py-3 text-sm font-bold transition",
                v.size === size ? "border-ink bg-ink text-white" : "border-bone-300 bg-white hover:border-turq-500",
                v.stock === 0 && "cursor-not-allowed text-ink-soft/40 line-through hover:border-bone-300",
              )}
            >
              {sizeLabel(v.size)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between md:hidden">
        <p className="text-sm font-bold">تعداد</p>
        <div className="flex items-center rounded-full border border-bone-300 bg-white px-1">
          <QtyStepper value={qty} max={variant?.stock ?? 1} onChange={setQty} />
        </div>
      </div>

      {/* phones: fixed action bar at the bottom of the screen */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-bone-200 bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xl md:static md:z-auto md:items-stretch md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div className="hidden items-center rounded-full border border-bone-300 bg-white px-1 md:flex">
          <QtyStepper value={qty} max={variant?.stock ?? 1} onChange={setQty} />
        </div>
        <div className="shrink-0 md:hidden">
          <p className="text-[11px] text-ink-soft">قیمت</p>
          <p className="text-base font-black">{toman(product.price * qty)}</p>
        </div>
        <button onClick={addToCart} disabled={!variant || variant.stock < 1} className={clsx("btn-primary flex-1 py-3.5 text-sm md:py-4 md:text-base", added && "bg-ink!")}>
          {added ? (
            <>
              <Check className="size-5" /> به سبد اضافه شد
            </>
          ) : !variant ? (
            "ابتدا سایز را انتخاب کنید"
          ) : variant.stock < 1 ? (
            "ناموجود"
          ) : (
            <>
              <ShoppingBag className="size-5" /> افزودن به سبد خرید
            </>
          )}
        </button>
      </div>
    </div>
  );
}
