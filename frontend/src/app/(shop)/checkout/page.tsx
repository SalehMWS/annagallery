import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { Steps } from "@/components/shop/Steps";

export const metadata: Metadata = { title: "تکمیل خرید", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="container-x py-5 sm:py-10">
      <Steps current={1} />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-bone-200" />}>
        <CheckoutForm />
      </Suspense>
    </div>
  );
}
