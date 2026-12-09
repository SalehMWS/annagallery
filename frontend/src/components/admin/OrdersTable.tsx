import Link from "next/link";
import { StatusBadge } from "@/components/shop/StatusBadge";
import { faDate, faNum, toman } from "@/lib/format";
import type { OrderSummary } from "@/lib/types";

export function OrdersTable({ orders }: { orders: OrderSummary[] }) {
  if (!orders.length) return <p className="px-6 py-10 text-center text-sm text-ink-soft">سفارشی یافت نشد.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-bone-50 text-right text-xs text-ink-soft">
          <tr>
            {["کد سفارش", "مشتری", "تاریخ", "تعداد", "مبلغ", "وضعیت"].map((h) => (
              <th key={h} className="px-6 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-bone-100">
          {orders.map((o) => (
            <tr key={o.id} className="transition hover:bg-bone-50">
              <td className="px-6 py-4 font-bold">
                <Link href={`/admin/orders/${o.code}`} className="hover:text-turq-700" dir="ltr">
                  {o.code}
                </Link>
              </td>
              <td className="px-6 py-4">{o.full_name}</td>
              <td className="px-6 py-4 whitespace-nowrap text-ink-soft">{faDate(o.created_at)}</td>
              <td className="px-6 py-4">{faNum(o.item_count)}</td>
              <td className="px-6 py-4 font-semibold whitespace-nowrap">{toman(o.total)}</td>
              <td className="px-6 py-4">
                <StatusBadge status={o.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
