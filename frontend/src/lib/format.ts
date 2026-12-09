import type { OrderStatus } from "./types";

const num = new Intl.NumberFormat("fa-IR");

export const faNum = (n: number | string) => (typeof n === "number" ? num.format(n) : n.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]));

export const toman = (n: number) => `${num.format(n)} تومان`;

export const discountPercent = (price: number, compare: number | null) =>
  compare && compare > price ? Math.round(((compare - price) / compare) * 100) : 0;

/** Backend timestamps are naive UTC. */
const asDate = (iso: string) => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`);

export const faDate = (iso: string) =>
  new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" }).format(asDate(iso));

export const faDateTime = (iso: string) =>
  new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(
    asDate(iso),
  );

export const toLatinDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

export const sizeLabel = (s: string) => (s === "FREE" ? "فری‌سایز" : faNum(s));

export const STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  pending: { label: "در انتظار پرداخت", tone: "bg-amber-50 text-amber-700 ring-amber-200" },
  paid: { label: "پرداخت‌شده", tone: "bg-turq-50 text-turq-700 ring-turq-200" },
  processing: { label: "در حال آماده‌سازی", tone: "bg-sky-50 text-sky-700 ring-sky-200" },
  shipped: { label: "ارسال‌شده", tone: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  delivered: { label: "تحویل‌شده", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  cancelled: { label: "لغوشده", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
};
