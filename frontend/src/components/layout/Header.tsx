import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { Logo } from "./Logo";
import { HeaderActions, MobileMenu } from "./HeaderClient";

const MESSAGES = [
  "ارسال رایگان برای خریدهای بالای ۳ میلیون تومان",
  "ارسال به سراسر ایران از کرمان",
  "۷ روز ضمانت تعویض کالا",
  "پرداخت امن با کلیه کارت‌های بانکی",
];

export async function Header() {
  const categories = await getCategories();
  const nav = [
    { href: "/shop?sort=newest", label: "جدیدترین‌ها" },
    ...categories.slice(0, 5).map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name.split("،")[0] })),
    { href: "/shop?on_sale=true", label: "حراج", accent: true },
  ];

  return (
    <>
      <div className="overflow-hidden bg-turq-900 py-2 text-xs text-turq-50">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap hover:[animation-play-state:paused]">
          {[...MESSAGES, ...MESSAGES, ...MESSAGES, ...MESSAGES].map((m, i) => (
            <span key={i} className="flex items-center gap-12">
              {m}
              <span className="text-turq-400">✦</span>
            </span>
          ))}
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-bone-200/80 bg-bone-100/85 backdrop-blur-xl">
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <MobileMenu categories={categories} />
            <Logo />
          </div>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="منوی اصلی">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={
                  n.accent
                    ? "rounded-full px-3.5 py-2 text-sm font-semibold text-rose transition hover:bg-rose/10"
                    : "rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-turq-50 hover:text-turq-700"
                }
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <HeaderActions />
        </div>
      </header>
    </>
  );
}
