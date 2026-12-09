import clsx from "clsx";
import { STATUS } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: OrderStatus }) {
  const s = STATUS[status];
  return <span className={clsx("inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1", s.tone)}>{s.label}</span>;
}
