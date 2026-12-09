"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, ShoppingCart, Users, X } from "lucide-react";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { useAuth } from "@/store/auth";
import { Logo } from "@/components/layout/Logo";
import { faNum } from "@/lib/format";

const NAV = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingCart },
  { href: "/admin/products", label: "محصولات", icon: Package },
  { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: FolderTree },
  { href: "/admin/customers", label: "مشتریان", icon: Users },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { ready, user } = useRequireAuth({ admin: true });
  const logout = useAuth((s) => s.logout);
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (!ready || !user)
    return (
      <>
        <div className="grid min-h-screen place-items-center">
          <div className="size-10 animate-spin rounded-full border-4 border-turq-200 border-t-turq-600" />
        </div>
        {/* keep the page in the tree (hidden) so Next.js can prerender/validate it; data loads client-side with the token */}
        <div hidden>{children}</div>
      </>
    );

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={clsx(
              "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
              active ? "bg-turq-600 text-white shadow-soft" : "text-turq-100/80 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const side = (
    <div className="flex h-full flex-col gap-8 p-5">
      <div className="px-2">
        <Logo light />
      </div>
      {nav}
      <div className="mt-auto space-y-2">
        <Link href="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-turq-100/80 hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-5" />
          مشاهده فروشگاه
        </Link>
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="text-sm font-semibold text-white">{user.full_name || "مدیر"}</p>
          <p className="mt-0.5 text-xs text-turq-200/70" dir="ltr">
            {faNum(user.phone)}
          </p>
          <button
            onClick={() => {
              logout();
              router.replace("/");
            }}
            className="mt-3 flex items-center gap-2 text-xs text-rose-300 hover:text-rose-200"
          >
            <LogOut className="size-3.5" />
            خروج
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bone-100">
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 bg-turq-950 lg:block">{side}</aside>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="absolute inset-y-0 right-0 w-72 bg-turq-950" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setOpen(false)} className="absolute top-5 left-4 text-white" aria-label="بستن">
              <X className="size-5" />
            </button>
            {side}
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-bone-200 bg-bone-100/85 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full hover:bg-bone-200" aria-label="منو">
            <Menu className="size-5" />
          </button>
          <span className="font-black">پنل مدیریت</span>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
