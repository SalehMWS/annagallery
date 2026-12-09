"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { Pager } from "@/components/admin/Pager";
import { useAdminApi } from "@/components/admin/useAdmin";
import { SmartImage } from "@/components/ui/SmartImage";
import { faNum, toman } from "@/lib/format";
import type { AdminProductRow, Paginated } from "@/lib/types";

export default function AdminProducts() {
  const { call, revalidate } = useAdminApi();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<AdminProductRow> | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      call<Paginated<AdminProductRow>>(`/api/admin/products?page=${page}&q=${encodeURIComponent(q)}`)
        .then(setData)
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [call, q, page, reload]);

  const remove = async (p: AdminProductRow) => {
    if (!confirm(`«${p.name}» حذف شود؟ این کار قابل بازگشت نیست.`)) return;
    await call(`/api/admin/products/${p.id}`, { method: "DELETE" });
    await revalidate();
    setReload((x) => x + 1);
  };

  return (
    <>
      <PageHeader
        title="محصولات"
        subtitle={data ? `${faNum(data.total)} محصول` : undefined}
        action={
          <Link href="/admin/products/new" className="btn-primary">
            <Plus className="size-4" />
            محصول جدید
          </Link>
        }
      />
      <div className="card overflow-hidden">
        <div className="border-b border-bone-200 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-soft" />
            <input
              className="input pr-11"
              placeholder="جستجوی نام یا اسلاگ..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-bone-50 text-right text-xs text-ink-soft">
              <tr>
                {["محصول", "دسته", "قیمت", "موجودی", "فروش", "وضعیت", ""].map((h, i) => (
                  <th key={i} className="px-5 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-bone-100">
              {!data
                ? Array.from({ length: 6 }, (_, i) => (
                    <tr key={i}>
                      <td colSpan={7} className="px-5 py-4">
                        <div className="h-12 animate-pulse rounded-xl bg-bone-100" />
                      </td>
                    </tr>
                  ))
                : data.items.map((p) => (
                    <tr key={p.id} className="transition hover:bg-bone-50">
                      <td className="px-5 py-3">
                        <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                          <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-bone-200">
                            <SmartImage src={p.image} alt="" fill sizes="44px" className="object-cover" />
                          </span>
                          <span>
                            <span className="block font-semibold hover:text-turq-700">{p.name}</span>
                            {p.is_featured && <span className="text-[11px] font-semibold text-turq-600">★ منتخب</span>}
                          </span>
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-ink-soft">{p.category}</td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <span className="font-semibold">{toman(p.price)}</span>
                        {p.compare_at_price && <span className="block text-xs text-ink-soft line-through">{faNum(p.compare_at_price)}</span>}
                      </td>
                      <td className="px-5 py-3">
                        <span className={p.total_stock === 0 ? "font-bold text-rose" : p.total_stock < 5 ? "font-bold text-amber-600" : ""}>{faNum(p.total_stock)}</span>
                      </td>
                      <td className="px-5 py-3">{faNum(p.sold_count)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.is_active ? "bg-turq-50 text-turq-700" : "bg-bone-200 text-ink-soft"}`}>
                          {p.is_active ? "فعال" : "پیش‌نویس"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <Link href={`/admin/products/${p.id}`} className="grid size-9 place-items-center rounded-full hover:bg-turq-50 hover:text-turq-700" aria-label="ویرایش">
                            <Pencil className="size-4" />
                          </Link>
                          <button onClick={() => remove(p)} className="grid size-9 place-items-center rounded-full hover:bg-rose/10 hover:text-rose" aria-label="حذف">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        {data && <Pager page={page} pages={data.pages} onChange={setPage} />}
      </div>
    </>
  );
}
