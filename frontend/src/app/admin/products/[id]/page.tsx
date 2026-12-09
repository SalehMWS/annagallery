import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-bone-200" />}>
      {props.params.then(({ id }) => (
        <ProductForm productId={Number(id)} />
      ))}
    </Suspense>
  );
}
