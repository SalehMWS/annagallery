"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowRight, ImagePlus, Link2, Loader2, Plus, Save, Star, Trash2, ChevronRight, ChevronLeft, Wand2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { toLatinDigits, toman } from "@/lib/format";
import type { Category, ProductDetail } from "@/lib/types";
import { SmartImage } from "@/components/ui/SmartImage";
import { PageHeader } from "./AdminShell";
import { useAdminApi } from "./useAdmin";

type VariantRow = { id?: number; size: string; color_name: string; color_hex: string; stock: string };

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "36", "38", "40", "42", "44", "FREE"];
const PRESET_COLORS: [string, string][] = [
  ["مشکی", "#1f1f1f"], ["سفید", "#f7f5ef"], ["استخوانی", "#e9e3d5"], ["کرم", "#efe2c4"], ["طوسی", "#9a9a9a"], ["سرمه‌ای", "#1f2a44"],
  ["فیروزه‌ای", "#30b5b0"], ["قرمز", "#c8102e"], ["زرشکی", "#7b1e2b"], ["صورتی", "#e8b4b8"], ["قهوه‌ای", "#6f4e37"], ["طلایی", "#c9a14a"],
];

const num = (s: string) => {
  const v = toLatinDigits(s).replace(/[^\d]/g, "");
  return v ? Number(v) : null;
};

export function ProductForm({ productId }: { productId?: number }) {
  const router = useRouter();
  const { call, revalidate } = useAdminApi();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loaded, setLoaded] = useState(!productId);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [compare, setCompare] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [active, setActive] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [genSizes, setGenSizes] = useState<string[]>([]);
  const [genColor, setGenColor] = useState<[string, string]>(PRESET_COLORS[0]);

  useEffect(() => {
    call<Category[]>("/api/categories").then(setCategories).catch(() => {});
    if (!productId) return;
    call<ProductDetail>(`/api/admin/products/${productId}`)
      .then((p) => {
        setName(p.name);
        setSlug(p.slug);
        setDescription(p.description);
        setPrice(String(p.price));
        setCompare(p.compare_at_price ? String(p.compare_at_price) : "");
        setCategoryId(p.category ? String(p.category.id) : "");
        setActive(p.is_active);
        setFeatured(p.is_featured);
        setImages(p.images);
        setVariants(p.variants.map((v) => ({ id: v.id, size: v.size, color_name: v.color_name, color_hex: v.color_hex, stock: String(v.stock) })));
        setLoaded(true);
      })
      .catch((e: ApiError) => setError(e.message));
  }, [call, productId]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      for (const f of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", f);
        const r = await call<{ url: string }>("/api/admin/upload", { method: "POST", body: fd });
        setImages((x) => [...x, r.url]);
      }
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const move = (i: number, d: -1 | 1) =>
    setImages((x) => {
      const j = i + d;
      if (j < 0 || j >= x.length) return x;
      const y = [...x];
      [y[i], y[j]] = [y[j], y[i]];
      return y;
    });

  const generate = () => {
    const [cName, cHex] = genColor;
    setVariants((rows) => {
      const next = [...rows];
      for (const s of genSizes) if (!next.some((r) => r.size === s && r.color_name === cName)) next.push({ size: s, color_name: cName, color_hex: cHex, stock: "5" });
      return next;
    });
  };

  const save = async () => {
    setError("");
    const p = num(price);
    if (!name.trim() || !p) return setError("نام و قیمت محصول الزامی است");
    if (!variants.length) return setError("حداقل یک تنوع (سایز/رنگ) اضافه کنید");
    setSaving(true);
    const body = {
      name,
      slug: slug || null,
      description,
      price: p,
      compare_at_price: num(compare),
      category_id: categoryId ? Number(categoryId) : null,
      is_active: active,
      is_featured: featured,
      images,
      variants: variants.map((v) => ({ id: v.id, size: v.size.trim(), color_name: v.color_name.trim(), color_hex: v.color_hex, stock: num(v.stock) ?? 0 })),
    };
    try {
      await call(productId ? `/api/admin/products/${productId}` : "/api/admin/products", {
        method: productId ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      await revalidate();
      router.push("/admin/products");
    } catch (e) {
      setError((e as ApiError).message);
      setSaving(false);
    }
  };

  if (!loaded) return error ? <p className="card p-8 text-rose">{error}</p> : <div className="h-96 animate-pulse rounded-3xl bg-bone-200" />;

  return (
    <>
      <Link href="/admin/products" className="mb-3 flex items-center gap-1 text-sm text-turq-700 hover:underline">
        <ArrowRight className="size-4" />
        بازگشت به محصولات
      </Link>
      <PageHeader
        title={productId ? "ویرایش محصول" : "محصول جدید"}
        action={
          <button onClick={save} disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            ذخیره محصول
          </button>
        }
      />
      {error && <p className="mb-6 rounded-2xl bg-rose/10 p-4 text-sm font-semibold text-rose">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card space-y-5 p-6">
            <h2 className="font-bold">اطلاعات اصلی</h2>
            <div>
              <label className="label">نام محصول</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: پالتو بلند آبی آسمانی" />
            </div>
            <div>
              <label className="label">نامک (اسلاگ آدرس) — اختیاری</label>
              <input className="input text-left" dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="sky-blue-long-coat" />
            </div>
            <div>
              <label className="label">توضیحات</label>
              <textarea className="input min-h-32" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">تصاویر</h2>
              <p className="text-xs text-ink-soft">تصویر اول، تصویر اصلی محصول است</p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {images.map((src, i) => (
                <div key={src + i} className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-bone-200">
                  <SmartImage src={src} alt="" fill sizes="160px" className="object-cover" />
                  {i === 0 && (
                    <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-turq-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Star className="size-3" /> اصلی
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 p-1.5 opacity-0 transition group-hover:opacity-100">
                    <button onClick={() => move(i, -1)} className="grid size-7 place-items-center rounded-full bg-white/90" aria-label="جابجایی">
                      <ChevronRight className="size-4" />
                    </button>
                    <button onClick={() => setImages((x) => x.filter((_, j) => j !== i))} className="grid size-7 place-items-center rounded-full bg-white/90 text-rose" aria-label="حذف">
                      <Trash2 className="size-3.5" />
                    </button>
                    <button onClick={() => move(i, 1)} className="grid size-7 place-items-center rounded-full bg-white/90" aria-label="جابجایی">
                      <ChevronLeft className="size-4" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-bone-300 text-sm text-ink-soft transition hover:border-turq-400 hover:text-turq-700"
              >
                {uploading ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
                آپلود تصویر
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => upload(e.target.files)} />
            <div className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Link2 className="absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-soft" />
                <input className="input pr-11 text-left" dir="ltr" placeholder="https://..." value={urlInput} onChange={(e) => setUrlInput(e.target.value)} />
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  if (/^https?:\/\//.test(urlInput.trim())) {
                    setImages((x) => [...x, urlInput.trim()]);
                    setUrlInput("");
                  }
                }}
              >
                افزودن لینک
              </button>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="font-bold">تنوع‌ها و موجودی (سایز × رنگ)</h2>
            <div className="mt-5 rounded-2xl bg-turq-50/60 p-4">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-turq-800">
                <Wand2 className="size-4" />
                ساخت سریع
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_SIZES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setGenSizes((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s]))}
                    className={clsx("rounded-lg border px-2.5 py-1 text-xs font-bold", genSizes.includes(s) ? "border-ink bg-ink text-white" : "border-bone-300 bg-white")}
                  >
                    {s === "FREE" ? "فری‌سایز" : s}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c[0]}
                    onClick={() => setGenColor(c)}
                    title={c[0]}
                    className={clsx("size-7 rounded-full ring-offset-2", genColor[0] === c[0] ? "ring-2 ring-turq-600" : "ring-1 ring-ink/10")}
                    style={{ background: c[1] }}
                  />
                ))}
              </div>
              <button onClick={generate} disabled={!genSizes.length} className="btn-dark mt-4 py-2 text-xs">
                افزودن {genSizes.length ? genSizes.length : ""} تنوع با رنگ «{genColor[0]}»
              </button>
            </div>

            <div className="mt-5 space-y-2">
              {variants.length > 0 && (
                <div className="hidden grid-cols-[1fr_1.4fr_60px_1fr_40px] gap-2 px-1 text-xs text-ink-soft sm:grid">
                  <span>سایز</span>
                  <span>نام رنگ</span>
                  <span>رنگ</span>
                  <span>موجودی</span>
                  <span />
                </div>
              )}
              {variants.map((v, i) => {
                const upd = (patch: Partial<VariantRow>) => setVariants((rows) => rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
                return (
                  <div key={v.id ?? `n${i}`} className="grid grid-cols-2 gap-2 rounded-2xl border border-bone-200 p-2 sm:grid-cols-[1fr_1.4fr_60px_1fr_40px] sm:border-0 sm:p-0">
                    <input className="input py-2" value={v.size} onChange={(e) => upd({ size: e.target.value })} placeholder="M" />
                    <input className="input py-2" value={v.color_name} onChange={(e) => upd({ color_name: e.target.value })} placeholder="مشکی" />
                    <input type="color" className="h-10 w-full cursor-pointer rounded-xl border border-bone-300 bg-white p-1" value={v.color_hex} onChange={(e) => upd({ color_hex: e.target.value })} />
                    <input className="input py-2" inputMode="numeric" value={v.stock} onChange={(e) => upd({ stock: e.target.value })} />
                    <button onClick={() => setVariants((rows) => rows.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-rose/10 hover:text-rose" aria-label="حذف">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                );
              })}
              <button onClick={() => setVariants((r) => [...r, { size: "", color_name: "", color_hex: "#1f1f1f", stock: "0" }])} className="btn-ghost text-turq-700">
                <Plus className="size-4" />
                افزودن ردیف
              </button>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card space-y-4 p-6">
            <h2 className="font-bold">قیمت‌گذاری (تومان)</h2>
            <div>
              <label className="label">قیمت فروش</label>
              <input className="input" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
              {num(price) ? <p className="mt-1.5 text-xs text-turq-700">{toman(num(price)!)}</p> : null}
            </div>
            <div>
              <label className="label">قیمت قبل از تخفیف (اختیاری)</label>
              <input className="input" inputMode="numeric" value={compare} onChange={(e) => setCompare(e.target.value)} />
              {num(compare) ? <p className="mt-1.5 text-xs text-ink-soft line-through">{toman(num(compare)!)}</p> : null}
            </div>
          </section>
          <section className="card space-y-4 p-6">
            <h2 className="font-bold">سازمان‌دهی</h2>
            <div>
              <label className="label">دسته‌بندی</label>
              <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">بدون دسته</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Switch label="نمایش در فروشگاه" checked={active} onChange={setActive} />
            <Switch label="محصول منتخب (صفحه اصلی)" checked={featured} onChange={setFeatured} />
          </section>
        </aside>
      </div>
    </>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between text-sm" role="switch" aria-checked={checked}>
      {label}
      <span className={clsx("relative h-6 w-11 rounded-full transition", checked ? "bg-turq-600" : "bg-bone-300")}>
        <span className={clsx("absolute top-1 size-4 rounded-full bg-white shadow transition-all", checked ? "right-6" : "right-1")} />
      </span>
    </button>
  );
}
