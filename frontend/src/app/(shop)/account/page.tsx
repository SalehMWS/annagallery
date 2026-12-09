import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountView } from "@/components/shop/AccountView";

export const metadata: Metadata = { title: "حساب کاربری", robots: { index: false } };

export default function AccountPage() {
  return (
    <div className="container-x py-5 sm:py-10">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-bone-200" />}>
        <AccountView />
      </Suspense>
    </div>
  );
}
