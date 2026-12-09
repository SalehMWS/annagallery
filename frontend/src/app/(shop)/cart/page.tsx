import { Suspense } from "react";
import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";

export const metadata: Metadata = { title: "سبد خرید", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-x py-5 sm:py-10">
      <h1 className="text-2xl font-black sm:text-3xl">سبد خرید</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-3xl bg-bone-200" />}>
        <CartView />
      </Suspense>
    </div>
  );
}
