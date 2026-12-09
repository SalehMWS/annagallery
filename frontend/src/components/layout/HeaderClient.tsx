"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, User, X, ChevronLeft } from "lucide-react";
import { cartCount, useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { useMounted } from "@/lib/hooks";
import { faNum } from "@/lib/format";
import type { Category } from "@/lib/types";
import { Logo } from "./Logo";

export function HeaderActions() {
  const mounted = useMounted();
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const user = useAuth((s) => s.user);
  const [searchOpen, setSearchOpen] = useState(false);
  const count = mounted ? cartCount(items) : 0;

  return (
    <div className="flex items-center gap-1">
      <button onClick={() => setSearchOpen(true)} className="grid size-11 place-items-center rounded-full text-ink transition hover:bg-turq-50 hover:text-turq-700" aria-label="جستجو">
        <Search className="size-5" />
      </button>
      <Link
        href={mounted && user ? (user.is_admin ? "/admin" : "/account") : "/login"}
        className="hidden size-11 place-items-center rounded-full text-ink transition hover:bg-turq-50 hover:text-turq-700 sm:grid"
        aria-label="حساب کاربری"
      >
        <User className="size-5" />
      </Link>
      <button
        onClick={() => setOpen(true)}
        className="relative grid size-11 place-items-center rounded-full bg-ink text-bone-50 transition hover:bg-turq-700"
        aria-label="سبد خرید"
      >
        <ShoppingBag className="size-5" />
        {count > 0 && (
          <span className="absolute -top-1 -left-1 grid min-w-5 place-items-center rounded-full bg-turq-500 px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-bone-100">
            {faNum(count)}
          </span>
        )}
      </button>
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </div>
  );
}

const SUGGESTIONS = ["پالتو", "پیراهن مجلسی", "کیف دستی", "گردنبند", "بافت", "جین"];

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const go = (term: string) => {
    if (!term.trim()) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm" onClick={onClose}>
      <div className="animate-fade-up bg-bone-50 shadow-soft" onClick={(e) => e.stopPropagation()}>
        <div className="container-x py-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              go(q);
            }}
            className="flex items-center gap-3 border-b-2 border-ink pb-3"
          >
            <Search className="size-6 text-turq-600" />
            <input
              ref={ref}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="دنبال چه می‌گردی؟"
              className="w-full bg-transparent text-2xl font-medium outline-none placeholder:text-ink-soft/40"
            />
            <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-bone-200" aria-label="بستن">
              <X className="size-5" />
            </button>
          </form>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-soft">جستجوهای پرطرفدار:</span>
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => go(s)} className="chip">
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobileMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const user = useAuth((s) => s.user);
  const mounted = useMounted();
  const close = () => setOpen(false);

  return (
    <>
      <button onClick={() => setOpen(true)} className="grid size-11 place-items-center rounded-full hover:bg-turq-50 lg:hidden" aria-label="منو">
        <Menu className="size-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm lg:hidden" onClick={close}>
          <aside
            className="absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col bg-bone-50 p-6 shadow-soft"
            style={{ animation: "fade-up .35s both" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button onClick={close} className="grid size-10 place-items-center rounded-full hover:bg-bone-200" aria-label="بستن">
                <X className="size-5" />
              </button>
            </div>
            <nav className="mt-8 flex flex-col gap-1 overflow-y-auto">
              {[
                { href: "/shop", label: "همه محصولات" },
                ...categories.map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name })),
                { href: "/shop?on_sale=true", label: "حراج" },
                { href: "/about", label: "درباره آنا گالری" },
              ].map((l) => (
                <Link key={l.href} href={l.href} onClick={close} className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-medium hover:bg-turq-50">
                  {l.label}
                  <ChevronLeft className="size-4 text-ink-soft" />
                </Link>
              ))}
            </nav>
            <Link href={mounted && user ? "/account" : "/login"} onClick={close} className="btn-primary mt-auto">
              <User className="size-4" />
              {mounted && user ? "حساب کاربری من" : "ورود / ثبت‌نام"}
            </Link>
          </aside>
        </div>
      )}
    </>
  );
}
