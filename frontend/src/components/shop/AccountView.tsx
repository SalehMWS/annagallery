"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, LayoutDashboard, Loader2, LogOut, Package, UserRound } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { faDate, faNum, toman } from "@/lib/format";
import type { OrderSummary, User } from "@/lib/types";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { useAuth } from "@/store/auth";
import { StatusBadge } from "./StatusBadge";

export function AccountView() {
  const router = useRouter();
  const { ready, token, user } = useRequireAuth();
  const { logout, setUser } = useAuth();
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!ready) return;
    api<OrderSummary[]>("/api/orders", { token })
      .then(setOrders)
      .catch(() => setOrders([]));
  }, [ready, token]);

  if (!ready || !user) return <div className="h-96 animate-pulse rounded-3xl bg-bone-200" />;

  const saveName = async () => {
    setSaving(true);
    setMsg("");
    try {
      setUser(await api<User>("/api/auth/me", { method: "PATCH", token, body: JSON.stringify({ full_name: name ?? user.full_name }) }));
      setMsg("ذخیره شد");
    } catch (e) {
      setMsg((e as ApiError).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-4">
        <div className="card p-6 text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-turq-50 text-turq-600">
            <UserRound className="size-9" />
          </span>
          <p className="mt-4 text-lg font-bold">{user.full_name || "کاربر آنا گالری"}</p>
          <p className="mt-1 text-sm text-ink-soft" dir="ltr">
            {faNum(user.phone)}
          </p>
          <p className="mt-1 text-xs text-ink-soft">عضو از {faDate(user.created_at)}</p>
        </div>
        {user.is_admin && (
          <Link href="/admin" className="btn-dark w-full">
            <LayoutDashboard className="size-4" />
            ورود به پنل مدیریت
          </Link>
        )}
        <button
          onClick={() => {
            logout();
            router.replace("/");
          }}
          className="btn-outline w-full text-rose"
        >
          <LogOut className="size-4" />
          خروج از حساب
        </button>
      </aside>

      <div className="space-y-8">
        <section className="card p-6">
          <h2 className="font-bold">اطلاعات حساب</h2>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="label" htmlFor="fn">
                نام و نام خانوادگی
              </label>
              <input id="fn" className="input" value={name ?? user.full_name} onChange={(e) => setName(e.target.value)} />
            </div>
            <button onClick={saveName} disabled={saving} className="btn-primary">
              {saving && <Loader2 className="size-4 animate-spin" />}
              ذخیره
            </button>
          </div>
          {msg && <p className="mt-3 text-sm text-turq-700">{msg}</p>}
        </section>

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-black">
            <Package className="size-5 text-turq-600" />
            سفارش‌های من
          </h2>
          {orders === null ? (
            <div className="h-40 animate-pulse rounded-3xl bg-bone-200" />
          ) : orders.length === 0 ? (
            <div className="card px-6 py-14 text-center">
              <p className="font-bold">هنوز سفارشی ثبت نکرده‌ای.</p>
              <Link href="/shop" className="btn-primary mt-5">
                شروع خرید
              </Link>
            </div>
          ) : (
            <ul className="card divide-y divide-bone-200">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/account/orders/${o.code}`} className="flex flex-wrap items-center gap-4 px-6 py-5 transition hover:bg-bone-50">
                    <div className="min-w-32">
                      <p className="font-bold" dir="ltr">
                        {o.code}
                      </p>
                      <p className="mt-1 text-xs text-ink-soft">{faDate(o.created_at)}</p>
                    </div>
                    <StatusBadge status={o.status} />
                    <p className="text-sm text-ink-soft">{faNum(o.item_count)} کالا</p>
                    <p className="ms-auto font-black">{toman(o.total)}</p>
                    <ChevronLeft className="size-4 text-ink-soft" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
