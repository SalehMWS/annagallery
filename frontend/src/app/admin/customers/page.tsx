"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { Pager } from "@/components/admin/Pager";
import { useAdminApi } from "@/components/admin/useAdmin";
import { faDate, faNum, toman } from "@/lib/format";
import type { Customer, Paginated } from "@/lib/types";

export default function AdminCustomers() {
  const { call } = useAdminApi();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<Customer> | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      call<Paginated<Customer>>(`/api/admin/customers?page=${page}&q=${encodeURIComponent(q)}`)
        .then(setData)
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [call, q, page]);

  return (
    <>
      <PageHeader title="مشتریان" subtitle={data ? `${faNum(data.total)} کاربر` : undefined} />
      <div className="card overflow-hidden">
        <div className="border-b border-bone-200 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-soft" />
            <input
              className="input pr-11"
              placeholder="نام یا شماره موبایل..."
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
                {["نام", "موبایل", "تاریخ عضویت", "سفارش موفق", "مجموع خرید"].map((h) => (
                  <th key={h} className="px-6 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-bone-100">
              {data?.items.map((c) => (
                <tr key={c.id} className="hover:bg-bone-50">
                  <td className="px-6 py-4 font-semibold">
                    {c.full_name || "—"}
                    {c.is_admin && <span className="mr-2 rounded-full bg-turq-50 px-2 py-0.5 text-[11px] text-turq-700">مدیر</span>}
                  </td>
                  <td className="px-6 py-4" dir="ltr">
                    {c.phone}
                  </td>
                  <td className="px-6 py-4 text-ink-soft">{faDate(c.created_at)}</td>
                  <td className="px-6 py-4">{faNum(c.orders)}</td>
                  <td className="px-6 py-4 font-semibold">{toman(c.spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data && <div className="m-4 h-64 animate-pulse rounded-2xl bg-bone-100" />}
        </div>
        {data && <Pager page={page} pages={data.pages} onChange={setPage} />}
      </div>
    </>
  );
}
