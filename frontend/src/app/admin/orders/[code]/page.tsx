import { Suspense } from "react";
import { AdminOrderDetail } from "@/components/admin/AdminOrderDetail";

export default function AdminOrderPage(props: PageProps<"/admin/orders/[code]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-bone-200" />}>
      {props.params.then(({ code }) => (
        <AdminOrderDetail code={code} />
      ))}
    </Suspense>
  );
}
