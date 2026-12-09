"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { useAdminApi } from "@/components/admin/useAdmin";
import { SmartImage } from "@/components/ui/SmartImage";
import { ApiError } from "@/lib/api";
import { faNum } from "@/lib/format";
import type { Category } from "@/lib/types";

type Draft = { id?: number; name: string; slug: string; description: string; image: string; sort_order: number };
const EMPTY: Draft = { name: "", slug: "", description: "", image: "", sort_order: 0 };

export default function AdminCategories() {
  const { call, revalidate } = useAdminApi();
  const [cats, setCats] = useState<Category[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => call<Category[]>("/api/categories").then(setCats), [call]);
  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    setError("");
    try {
      const body = JSON.stringify({ ...draft, slug: draft.slug || null });
      await call(draft.id ? `/api/admin/categories/${draft.id}` : "/api/admin/categories", { method: draft.id ? "PUT" : "POST", body });
      await revalidate();
      setDraft(null);
      await load();
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c: Category) => {
    if (!confirm(`دسته «${c.name}» حذف شود؟ محصولات آن بدون دسته می‌شوند.`)) return;
    await call(`/api/admin/categories/${c.id}`, { method: "DELETE" });
    await revalidate();
    await load();
  };

  return (
    <>
      <PageHeader
        title="دسته‌بندی‌ها"
        subtitle="ترتیب، تصویر و توضیح هر دسته در صفحه اصلی و فروشگاه نمایش داده می‌شود"
        action={
          <button onClick={() => setDraft({ ...EMPTY, sort_order: cats?.length ?? 0 })} className="btn-primary">
            <Plus className="size-4" />
            دسته جدید
          </button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cats === null
          ? Array.from({ length: 6 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-3xl bg-bone-200" />)
          : cats.map((c) => (
              <div key={c.id} className="card flex items-center gap-4 p-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-t-full rounded-b-xl bg-bone-200">
                  <SmartImage src={c.image} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{c.name}</p>
                  <p className="text-xs text-ink-soft" dir="ltr">
                    /{c.slug}
                  </p>
                  <p className="mt-1 text-xs text-turq-700">{faNum(c.product_count)} محصول فعال</p>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => setDraft({ ...c })} className="grid size-9 place-items-center rounded-full hover:bg-turq-50 hover:text-turq-700" aria-label="ویرایش">
                    <Pencil className="size-4" />
                  </button>
                  <button onClick={() => remove(c)} className="grid size-9 place-items-center rounded-full hover:bg-rose/10 hover:text-rose" aria-label="حذف">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" onClick={() => setDraft(null)}>
          <div className="card w-full max-w-lg animate-fade-up p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-black">{draft.id ? "ویرایش دسته" : "دسته جدید"}</h2>
              <button onClick={() => setDraft(null)} className="grid size-9 place-items-center rounded-full hover:bg-bone-200" aria-label="بستن">
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="label">نام</label>
                <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-[1fr_100px] gap-3">
                <div>
                  <label className="label">نامک (اختیاری)</label>
                  <input className="input text-left" dir="ltr" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
                </div>
                <div>
                  <label className="label">ترتیب</label>
                  <input className="input" type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} />
                </div>
              </div>
              <div>
                <label className="label">لینک تصویر</label>
                <input className="input text-left" dir="ltr" value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label className="label">توضیح کوتاه</label>
                <textarea className="input" rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
              </div>
              {error && <p className="text-sm text-rose">{error}</p>}
              <button onClick={save} disabled={saving || !draft.name.trim()} className="btn-primary w-full">
                {saving && <Loader2 className="size-4 animate-spin" />}
                ذخیره
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
