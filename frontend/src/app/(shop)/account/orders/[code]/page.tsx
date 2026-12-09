import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderView } from "@/components/shop/OrderView";

export const metadata: Metadata = { title: "جزئیات سفارش", robots: { index: false } };

export default function OrderPage(props: PageProps<"/account/orders/[code]">) {
  return (
    <div className="container-x py-10">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-bone-200" />}>
        {props.params.then(({ code }) => (
          <OrderView code={code} />
        ))}
      </Suspense>
    </div>
  );
}
