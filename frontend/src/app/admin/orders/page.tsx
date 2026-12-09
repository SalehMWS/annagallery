"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { Pager } from "@/components/admin/Pager";
import { useAdminApi } from "@/components/admin/useAdmin";
import { faNum, STATUS } from "@/lib/format";
import type { OrderStatus, OrderSummary, Paginated } from "@/lib/types";

const TABS: (OrderStatus | "")[] = ["", "paid", "processing", "shipped", "delivered", "pending", "cancelled"];

export default function AdminOrders() {
  const { call } = useAdminApi();
  const [status, setStatus] = useState<OrderStatus | "">(() =>
    typeof window === "undefined" ? "" : ((new URLSearchParams(window.location.search).get("status") as OrderStatus) ?? ""),
  );
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<OrderSummary> | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      call<Paginated<OrderSummary>>(`/api/admin/orders?page=${page}${status ? `&status=${status}` : ""}&q=${encodeURIComponent(q)}`)
        .then(setData)
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [call, status, q, page]);

  return (
    <>
      <PageHeader title="سفارش‌ها" subtitle={data ? `${faNum(data.total)} سفارش` : undefined} />
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-bone-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t || "all"}
                onClick={() => {
                  setStatus(t);
                  setPage(1);
                }}
                className={clsx("chip shrink-0", status === t && "chip-active")}
              >
                {t ? STATUS[t].label : "همه"}
              </button>
            ))}
          </div>
          <div className="relative lg:w-72">
            <Search className="absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-soft" />
            <input
              className="input pr-11"
              placeholder="کد، نام یا موبایل..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
        {data ? <OrdersTable orders={data.items} /> : <div className="m-4 h-64 animate-pulse rounded-2xl bg-bone-100" />}
        {data && <Pager page={page} pages={data.pages} onChange={setPage} />}
      </div>
    </>
  );
}
