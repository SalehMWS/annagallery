import Link from "next/link";
import { ChevronDown, MapPin, ShieldCheck, RefreshCw, Truck, Headphones } from "lucide-react";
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
    <footer className="pb-tabbar mt-16 bg-turq-950 text-turq-100 md:mt-24">
      <div className="border-b border-white/10">
        <div className="container-x grid grid-cols-2 gap-x-4 gap-y-6 py-8 md:py-10 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/5 text-turq-300 ring-1 ring-white/10 md:size-11">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-bone-50 md:text-base">{title}</p>
                <p className="mt-1 text-xs leading-6 text-turq-200/70">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-12 md:gap-10 md:py-14">
        <div className="lg:col-span-5">
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-8 text-turq-100/75">
            آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است. مجموعه‌ای از پوشاک، کیف و اکسسوری بانوان که با سلیقه و دقت انتخاب شده‌اند
          </p>
          <p className="mt-5 flex items-center gap-2 text-sm text-turq-200">
            <MapPin className="size-4" />
            کرمان
          </p>
        </div>
        <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-5 md:grid md:grid-cols-5 md:gap-10 md:divide-y-0 md:border-0">
          <LinkGroup title="دسته‌بندی‌ها" className="md:col-span-3" links={categories.map((c) => [`/shop?category=${c.slug}`, c.name])} />
          <LinkGroup
            title="آنا گالری"
            className="md:col-span-2"
            links={[
              ["/about", "درباره ما"],
              ["/shop", "فروشگاه"],
              ["/shop?on_sale=true", "حراج"],
              ["/account", "پیگیری سفارش"],
              ["/cart", "سبد خرید"],
            ]}
          />
        </div>
        <div className="flex items-center gap-4 lg:col-span-2 lg:block">
          <h3 className="font-bold text-bone-50">نماد اعتماد</h3>
          <div className="grid size-24 place-items-center rounded-2xl border border-dashed border-white/20 text-center text-xs text-turq-200/60 lg:mt-4 lg:size-28">
            محل قرارگیری
            <br />
            اینماد
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-turq-200/60">
        © ۱۴۰۵ آنا گالری — تمامی حقوق محفوظ است
      </div>
    </footer>
  );
}

/** Accordion on phones, plain column on tablet/desktop. */
function LinkGroup({ title, links, className }: { title: string; links: string[][]; className?: string }) {
  const list = (
    <ul className="space-y-2.5 pb-5 text-sm md:mt-4 md:pb-0">
      {links.map(([href, label]) => (
        <li key={href}>
          <Link href={href} className="text-turq-100/70 transition hover:text-turq-300">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={className}>
      <details className="group md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-bold text-bone-50 [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown className="size-4 text-turq-300 transition group-open:rotate-180" />
        </summary>
        {list}
      </details>
      <div className="hidden md:block">
        <h3 className="font-bold text-bone-50">{title}</h3>
        {list}
      </div>
    </div>
  );
}
