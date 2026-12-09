import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Gem, Heart, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "درباره آنا گالری",
  description: "آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است. داستان شکل‌گیری آنا گالری و آنچه برایش ارزش قائلیم",
};

const U = (id: string, w = 1000) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-turq-900 text-bone-50">
        <div className="container-x relative grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:py-24">
          <div>
            <p className="font-display text-xs tracking-[0.3em] text-turq-300 sm:text-sm sm:tracking-[0.4em]" dir="ltr">
              OUR STORY
            </p>
            <h1 className="mt-4 text-3xl leading-[1.5] font-black sm:mt-5 sm:text-4xl lg:text-5xl lg:leading-[1.45]">درباره آنا گالری</h1>
            <p className="mt-4 max-w-lg text-base leading-8 text-turq-100/90 sm:mt-6 sm:text-lg sm:leading-9">آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است</p>
          </div>
          <div className="relative mx-auto grid w-full max-w-xs grid-cols-2 gap-3 sm:max-w-md sm:gap-4">
            <div className="relative mt-12 aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl">
              <Image src={U("photo-1490481651871-ab68de25d43d", 600)} alt="" fill sizes="240px" className="object-cover" preload />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl">
              <Image src={U("photo-1566150905458-1bf1fc113f0d", 600)} alt="" fill sizes="240px" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-10 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-6 text-base leading-9 text-ink-soft sm:space-y-8 sm:text-lg sm:leading-10">
          <p>
            <span className="font-bold text-ink">آنا گالری</span> از علاقه من به استایل و سلیقهٔ خانم‌ها شکل گرفت؛ از این‌که هر خانم بتواند لباس، کیف و
            اکسسوری‌هایی پیدا کند که واقعاً شبیه خودش باشد. ما در کرمان مجموعه‌ای از پوشاک و اکسسوری بانوان را با دقت انتخاب می‌کنیم؛ نه صرفاً برای فروش،
            بلکه برای این‌که هر انتخاب، به استایل و حال‌وهوای صاحبش نزدیک باشد
          </p>
          <p>
            در آنا گالری تلاش می‌کنیم تنوع سلیقه، کیفیت و به‌روز بودن را کنار هم داشته باشیم. از یک استایل سادهٔ روزمره تا یک انتخاب خاص برای مهمانی، دوست
            داریم کنارت باشیم تا خریدت فقط یک خرید نباشد؛ یک تجربهٔ خوب و یک انتخاب درست باشد
          </p>
          <blockquote className="rounded-3xl border-r-4 border-turq-500 bg-white px-5 py-5 text-lg leading-[1.8] sm:rounded-4xl sm:px-8 sm:py-7 sm:text-2xl font-black text-ink shadow-card">
            آنا گالری؛ از کرمان، برای استایلی که شبیه خودت است
          </blockquote>
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl gap-3 sm:mt-20 sm:grid-cols-3 sm:gap-6">
          {[
            { icon: Sparkles, title: "تنوع سلیقه", text: "از استایل سادهٔ روزمره تا انتخاب‌های خاص برای مهمانی" },
            { icon: Gem, title: "کیفیت", text: "هر قطعه با دقت انتخاب و پیش از ارسال بررسی می‌شود" },
            { icon: Heart, title: "به‌روز بودن", text: "همگام با مد روز، اما همیشه شبیه خودت" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card flex items-center gap-4 p-5 sm:block sm:p-8 sm:text-center">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-turq-50 text-turq-600 sm:mx-auto sm:size-14">
                <Icon className="size-6" />
              </span>
              <div>
              <h2 className="text-base font-black sm:mt-5 sm:text-lg">{title}</h2>
              <p className="mt-1 text-sm leading-7 text-ink-soft sm:mt-2">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center sm:mt-16">
          <Link href="/shop" className="btn-primary px-8 py-4 text-base">
            مشاهده مجموعه آنا گالری
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
