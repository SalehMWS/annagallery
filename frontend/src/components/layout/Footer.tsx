import Link from "next/link";
import { MapPin, ShieldCheck, RefreshCw, Truck, Headphones } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { Logo } from "./Logo";

export const PERKS = [
  { icon: Truck, title: "ارسال به سراسر ایران", text: "رایگان برای خریدهای بالای ۳ میلیون" },
  { icon: RefreshCw, title: "۷ روز ضمانت تعویض", text: "اگر اندازه نبود، عوضش می‌کنیم" },
  { icon: ShieldCheck, title: "تضمین کیفیت", text: "هر کالا با دقت انتخاب و بررسی می‌شود" },
  { icon: Headphones, title: "مشاوره استایل", text: "برای انتخاب سایز و ست کنار شما هستیم" },
];

export async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="mt-24 bg-turq-950 text-turq-100">
      <div className="border-b border-white/10">
        <div className="container-x grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/5 text-turq-300 ring-1 ring-white/10">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-bone-50">{title}</p>
                <p className="mt-1 text-xs leading-6 text-turq-200/70">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-8 text-turq-100/75">
            آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است. مجموعه‌ای از پوشاک، کیف و اکسسوری بانوان که با سلیقه و دقت انتخاب شده‌اند.
          </p>
          <p className="mt-5 flex items-center gap-2 text-sm text-turq-200">
            <MapPin className="size-4" />
            کرمان
          </p>
        </div>
        <div className="md:col-span-3">
          <h3 className="font-bold text-bone-50">دسته‌بندی‌ها</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/shop?category=${c.slug}`} className="text-turq-100/70 transition hover:text-turq-300">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h3 className="font-bold text-bone-50">آنا گالری</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["/about", "درباره ما"],
              ["/shop", "فروشگاه"],
              ["/shop?on_sale=true", "حراج"],
              ["/account", "پیگیری سفارش"],
              ["/cart", "سبد خرید"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-turq-100/70 transition hover:text-turq-300">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h3 className="font-bold text-bone-50">نماد اعتماد</h3>
          <div className="mt-4 grid size-28 place-items-center rounded-2xl border border-dashed border-white/20 text-center text-xs text-turq-200/60">
            محل قرارگیری
            <br />
            اینماد
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-turq-200/60">
        © ۱۴۰۵ آنا گالری — تمامی حقوق محفوظ است.
      </div>
    </footer>
  );
}
