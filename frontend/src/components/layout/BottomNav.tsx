"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Home, LayoutGrid, ShoppingBag, Store, User } from "lucide-react";
import { cartCount, useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { useMounted } from "@/lib/hooks";
import { faNum } from "@/lib/format";

/** App-style tab bar for phones. Product & checkout pages show their own action bar instead. */
export function BottomNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const items = useCart((s) => s.items);
  const openCart = useCart((s) => s.setOpen);
  const user = useAuth((s) => s.user);
  const { menuOpen, setMenu } = useUI();

  if (pathname.startsWith("/product/") || pathname.startsWith("/checkout")) return null;
  const count = mounted ? cartCount(items) : 0;
  const accountHref = mounted && user ? "/account" : "/login";

  const tab = "relative flex flex-1 flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-semibold transition active:scale-95";
  const on = "text-turq-700";
  const off = "text-ink-soft";
  const dot = <span className="absolute top-0 h-1 w-8 rounded-b-full bg-turq-600" />;

  const isShop = pathname === "/shop";
  const isHome = pathname === "/home";
  const isAccount = pathname.startsWith("/account") || pathname === "/login";

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-bone-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      aria-label="ناوبری اصلی"
    >
      <div className="flex">
        <Link href="/shop" className={clsx(tab, isShop && !menuOpen ? on : off)}>
          {isShop && !menuOpen && dot}
          <Store className="size-[22px]" strokeWidth={isShop ? 2.4 : 1.8} />
          فروشگاه
        </Link>
        <Link href="/home" className={clsx(tab, isHome && !menuOpen ? on : off)}>
          {isHome && !menuOpen && dot}
          <Home className="size-[22px]" strokeWidth={isHome ? 2.4 : 1.8} />
          خانه
        </Link>
        <button onClick={() => setMenu(true)} className={clsx(tab, menuOpen ? on : off)}>
          {menuOpen && dot}
          <LayoutGrid className="size-[22px]" strokeWidth={menuOpen ? 2.4 : 1.8} />
          دسته‌بندی‌ها
        </button>
        <button onClick={() => openCart(true)} className={clsx(tab, pathname === "/cart" ? on : off)}>
          {pathname === "/cart" && dot}
          <span className="relative">
            <ShoppingBag className="size-[22px]" strokeWidth={1.8} />
            {count > 0 && (
              <span className="absolute -top-1.5 -left-2.5 grid min-w-[18px] place-items-center rounded-full bg-turq-600 px-1 text-[10px] leading-[18px] font-bold text-white ring-2 ring-white">
                {faNum(count)}
              </span>
            )}
          </span>
          سبد خرید
        </button>
        <Link href={accountHref} className={clsx(tab, isAccount ? on : off)}>
          {isAccount && dot}
          <User className="size-[22px]" strokeWidth={isAccount ? 2.4 : 1.8} />
          {mounted && user ? "حساب من" : "ورود"}
        </Link>
      </div>
    </nav>
  );
}
