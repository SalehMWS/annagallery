import { Suspense } from "react";
import { getCategories } from "@/lib/catalog";
import { Logo } from "./Logo";
import { HeaderActions, HeaderShell, MenuButton, MenuSheet, NavLinks, SearchOverlay, type NavItem } from "./HeaderClient";

export async function Header() {
  const categories = await getCategories();
  const nav: NavItem[] = [
    { href: "/home", label: "خانه" },
    { href: "/shop", label: "همه محصولات" },
    ...categories.slice(0, 5).map((c, i) => ({ href: `/shop?category=${c.slug}`, label: c.name.split("،")[0], wide: i >= 3 })),
    { href: "/shop?on_sale=true", label: "حراج", accent: true },
  ];

  return (
    <>
      <HeaderShell>
        <div className="flex items-center gap-1">
          <MenuButton />
          <Logo />
        </div>
        <Suspense fallback={<NavLinks nav={nav} />}>
          <NavLinks nav={nav} live />
        </Suspense>
        <HeaderActions />
      </HeaderShell>
      <MenuSheet categories={categories} />
      <SearchOverlay />
    </>
  );
}
