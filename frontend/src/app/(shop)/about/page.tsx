import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Gem, Heart, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "درباره آنا گالری",
  description: "آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است. داستان شکل‌گیری آنا گالری و آنچه برایش ارزش قائلیم.",
};

const U = (id: string, w = 1000) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-turq-900 text-bone-50">
        <div className="pointer-events-none absolute -left-32 -top-32 size-[30rem] rounded-full bg-turq-600/30 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="font-display text-sm tracking-[0.4em] text-turq-300" dir="ltr">
              OUR STORY
            </p>
            <h1 className="mt-5 text-4xl leading-[1.5] font-black lg:text-5xl lg:leading-[1.45]">درباره آنا گالری</h1>
            <p className="mt-6 max-w-lg text-lg leading-9 text-turq-100/90">آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است.</p>
          </div>
          <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4">
            <div className="relative mt-12 aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl">
              <Image src={U("photo-1490481651871-ab68de25d43d", 600)} alt="" fill sizes="240px" className="object-cover" preload />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl">
              <Image src={U("photo-1566150905458-1bf1fc113f0d", 600)} alt="" fill sizes="240px" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="mx-auto max-w-3xl space-y-8 text-lg leading-10 text-ink-soft">
          <p>
            <span className="font-bold text-ink">آنا گالری</span> از علاقه من به استایل و سلیقهٔ خانم‌ها شکل گرفت؛ از این‌که هر خانم بتواند لباس، کیف و
            اکسسوری‌هایی پیدا کند که واقعاً شبیه خودش باشد. ما در کرمان مجموعه‌ای از پوشاک و اکسسوری بانوان را با دقت انتخاب می‌کنیم؛ نه صرفاً برای فروش،
            بلکه برای این‌که هر انتخاب، به استایل و حال‌وهوای صاحبش نزدیک باشد.
          </p>
          <p>
            در آنا گالری تلاش می‌کنیم تنوع سلیقه، کیفیت و به‌روز بودن را کنار هم داشته باشیم. از یک استایل سادهٔ روزمره تا یک انتخاب خاص برای مهمانی، دوست
            داریم کنارت باشیم تا خریدت فقط یک خرید نباشد؛ یک تجربهٔ خوب و یک انتخاب درست باشد.
          </p>
          <blockquote className="rounded-4xl border-r-4 border-turq-500 bg-white px-8 py-7 text-2xl leading-[1.8] font-black text-ink shadow-card">
            آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است.
          </blockquote>
        </div>

        <div className="mx-auto mt-20 grid max-w-5xl gap-6 sm:grid-cols-3">
          {[
            { icon: Sparkles, title: "تنوع سلیقه", text: "از استایل سادهٔ روزمره تا انتخاب‌های خاص برای مهمانی." },
            { icon: Gem, title: "کیفیت", text: "هر قطعه با دقت انتخاب و پیش از ارسال بررسی می‌شود." },
            { icon: Heart, title: "به‌روز بودن", text: "همگام با مد روز، اما همیشه شبیه خودت." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-8 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-turq-50 text-turq-600">
                <Icon className="size-6" />
              </span>
              <h2 className="mt-5 text-lg font-black">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-ink-soft">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/shop" className="btn-primary px-8 py-4 text-base">
            مشاهده مجموعه آنا گالری
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
