"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Menu, Search, ShoppingBag, User, X, Info, Home, LayoutGrid, Percent, Sparkles } from "lucide-react";
import { cartCount, useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { useMounted } from "@/lib/hooks";
import { faNum } from "@/lib/format";
import type { Category } from "@/lib/types";

export type NavItem = { href: string; label: string; accent?: boolean; wide?: boolean };

/** Floating glass bar that gains a shadow once the page scrolls. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 md:px-4 md:pt-4">
      <div
        className={clsx(
          "mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-2xl border pr-2 pl-2 transition-all duration-300 md:h-16 md:rounded-full md:pr-3 md:pl-2",
          scrolled ? "border-white/70 bg-white/80 shadow-soft backdrop-blur-xl" : "border-bone-200/80 bg-white/55 backdrop-blur-md",
        )}
      >
        {children}
      </div>
    </header>
  );
}

function isActive(href: string, pathname: string, sp: URLSearchParams | null) {
  if (!sp) return false;
  const u = new URL(href, "http://x");
  if (u.pathname !== pathname) return false;
  // exact match of the filter set (page number ignored)
  const cur = [...sp.entries()].filter(([k]) => k !== "page");
  const want = [...u.searchParams.entries()];
  return cur.length === want.length && want.every(([k, v]) => sp.get(k) === v);
}

/** Desktop links as a segmented control; `live` highlights the current page (needs Suspense). */
export function NavLinks({ nav, live = false }: { nav: NavItem[]; live?: boolean }) {
  return (
    <nav className="hidden items-center gap-0.5 rounded-full bg-bone-100/90 p-1 ring-1 ring-bone-200/70 lg:flex" aria-label="منوی اصلی">
      {live ? <LiveLinks nav={nav} /> : nav.map((n) => <NavLink key={n.href} n={n} active={false} />)}
    </nav>
  );
}

function LiveLinks({ nav }: { nav: NavItem[] }) {
  const pathname = usePathname();
  const sp = useSearchParams();
  return nav.map((n) => <NavLink key={n.href} n={n} active={isActive(n.href, pathname, sp)} />);
}

function NavLink({ n, active }: { n: NavItem; active: boolean }) {
  return (
    <Link
      href={n.href}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold whitespace-nowrap transition xl:px-4",
        n.wide && "hidden xl:flex",
        active ? "bg-white text-turq-700 shadow-sm" : n.accent ? "text-rose hover:bg-white/70" : "text-ink-soft hover:bg-white/70 hover:text-ink",
      )}
    >
      {n.accent && <span className="size-1.5 animate-pulse rounded-full bg-rose" />}
      {n.label}
    </Link>
  );
}

export function MenuButton() {
  const setMenu = useUI((s) => s.setMenu);
  return (
    <button onClick={() => setMenu(true)} className="hidden size-11 place-items-center rounded-full hover:bg-bone-100 md:grid lg:hidden" aria-label="منو">
      <Menu className="size-5" />
    </button>
  );
}

export function HeaderActions() {
  const mounted = useMounted();
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const user = useAuth((s) => s.user);
  const setSearch = useUI((s) => s.setSearch);
  const count = mounted ? cartCount(items) : 0;

  return (
    <div className="flex items-center gap-1">
      {/* mobile: search looks like a field */}
      <button
        onClick={() => setSearch(true)}
        className="flex h-10 items-center gap-2 rounded-xl bg-bone-100 px-3.5 text-sm text-ink-soft ring-1 ring-bone-200 transition active:scale-95 md:hidden"
        aria-label="جستجو"
      >
        <Search className="size-4" />
        جستجو
      </button>
      <Link href="/home" className="grid size-10 place-items-center rounded-xl bg-bone-100 text-ink-soft ring-1 ring-bone-200 transition active:scale-95 md:hidden" aria-label="صفحه اصلی">
        <Home className="size-[18px]" />
      </Link>
      <button onClick={() => setSearch(true)} className="hidden size-11 place-items-center rounded-full text-ink transition hover:bg-bone-100 hover:text-turq-700 md:grid" aria-label="جستجو">
        <Search className="size-5" />
      </button>
      <Link
        href={mounted && user ? (user.is_admin ? "/admin" : "/account") : "/login"}
        className="hidden size-11 place-items-center rounded-full text-ink transition hover:bg-bone-100 hover:text-turq-700 md:grid"
        aria-label="حساب کاربری"
      >
        <User className="size-5" />
      </Link>
      <button
        onClick={() => setOpen(true)}
        className="relative hidden h-11 items-center gap-2 rounded-full bg-ink pr-3.5 pl-4 text-sm font-semibold text-bone-50 transition hover:bg-turq-700 md:flex"
        aria-label="سبد خرید"
      >
        <ShoppingBag className="size-[18px]" />
        سبد
        <span className={clsx("grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5 font-bold", count > 0 ? "bg-turq-400 text-turq-950" : "bg-white/15")}>
          {faNum(count)}
        </span>
      </button>
    </div>
  );
}

const SUGGESTIONS = ["پالتو", "پیراهن مجلسی", "کیف دستی", "گردنبند", "بافت", "جین"];

export function SearchOverlay() {
  const { searchOpen, setSearch } = useUI();
  if (!searchOpen) return null;
  return <SearchPanel onClose={() => setSearch(false)} />;
}

function SearchPanel({ onClose }: { onClose: () => void }) {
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
    <div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm" onClick={onClose}>
      <div className="animate-fade-up bg-bone-50 pt-[env(safe-area-inset-top)] shadow-soft" onClick={(e) => e.stopPropagation()}>
        <div className="container-x py-5 md:py-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              go(q);
            }}
            className="flex items-center gap-3 rounded-2xl bg-white px-4 ring-1 ring-bone-300 focus-within:ring-2 focus-within:ring-turq-400 md:rounded-none md:border-b-2 md:border-ink md:bg-transparent md:px-0 md:pb-3 md:ring-0 md:focus-within:ring-0"
          >
            <Search className="size-5 shrink-0 text-turq-600 md:size-6" />
            <input
              ref={ref}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="دنبال چه می‌گردی؟"
              enterKeyHint="search"
              className="h-12 w-full bg-transparent text-base font-medium outline-none placeholder:text-ink-soft/40 md:text-2xl"
            />
            <button type="button" onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-bone-200" aria-label="بستن">
              <X className="size-5" />
            </button>
          </form>
          <p className="mt-5 text-xs font-semibold text-ink-soft">جستجوهای پرطرفدار</p>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => go(s)} className="chip shrink-0">
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Category sheet: bottom sheet on phones, side panel on tablets. */
export function MenuSheet({ categories }: { categories: Category[] }) {
  const { menuOpen, setMenu } = useUI();
  const close = () => setMenu(false);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  if (!menuOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm lg:hidden" onClick={close}>
      <aside
        className="absolute inset-x-0 bottom-0 max-h-[88dvh] animate-sheet-up overflow-y-auto rounded-t-[2rem] bg-bone-50 px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-soft md:inset-x-auto md:inset-y-0 md:right-0 md:max-h-none md:w-96 md:animate-fade-up md:rounded-none md:pt-6"
        onClick={(e) => e.stopPropagation()}
        aria-label="دسته‌بندی‌ها"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-bone-300 md:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">دسته‌بندی‌ها</h2>
          <button onClick={close} className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-bone-200" aria-label="بستن">
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?category=${c.slug}`} onClick={close} className="group text-center">
              <span className="relative block aspect-[3/4] overflow-hidden rounded-t-full rounded-b-2xl bg-bone-200">
                {c.image && <Image src={c.image} alt="" fill sizes="120px" className="object-cover transition duration-500 group-active:scale-105" />}
              </span>
              <span className="mt-2 block text-xs leading-5 font-bold">{c.name}</span>
            </Link>
          ))}
        </div>
        <nav className="mt-6 grid gap-2">
          {[
            { href: "/home", label: "صفحه اصلی", icon: Home },
            { href: "/shop", label: "همه محصولات", icon: LayoutGrid },
            { href: "/shop?sort=newest", label: "جدیدترین‌ها", icon: Sparkles },
            { href: "/shop?on_sale=true", label: "حراج و تخفیف‌ها", icon: Percent },
            { href: "/about", label: "درباره آنا گالری", icon: Info },
          ].map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={close} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-sm font-semibold ring-1 ring-bone-200 active:bg-turq-50">
              <Icon className="size-4 text-turq-600" />
              {label}
              <ArrowLeft className="ms-auto size-4 text-ink-soft" />
            </Link>
          ))}
        </nav>
      </aside>
    </div>
  );
}
