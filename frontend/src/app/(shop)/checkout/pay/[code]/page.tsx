import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentGateway } from "@/components/shop/PaymentGateway";
import { Steps } from "@/components/shop/Steps";

export const metadata: Metadata = { title: "پرداخت", robots: { index: false } };

export default function PayPage(props: PageProps<"/checkout/pay/[code]">) {
  return (
    <div className="container-x py-10">
      <Steps current={2} />
      <Suspense fallback={<div className="mx-auto h-96 max-w-lg animate-pulse rounded-3xl bg-bone-200" />}>
        {props.params.then(({ code }) => (
          <PaymentGateway code={code} />
        ))}
      </Suspense>
    </div>
  );
}
