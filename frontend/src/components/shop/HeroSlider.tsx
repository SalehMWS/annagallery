"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import clsx from "clsx";
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { faNum } from "@/lib/format";

const img = (id: string, w = 1400) => `https://images.unsplash.com/${id}?w=${w}&q=85&auto=format&fit=crop`;

type Slide = {
  photo: string;
  label: string; // thumbnail caption
  eyebrow: string;
  title: [string, string, string]; // line 1, highlighted words, ending
  text: string;
  cta: { label: string; href: string };
  bg: string; // section background (solid, no gradient)
  arch: string; // color behind the photo
  accent: string; // highlighted words + small accents
  button: string;
};

const SLIDES: Slide[] = [
  {
    photo: "photo-1509631179647-0177331693ae",
    label: "کالکشن جدید",
    eyebrow: "کالکشن پاییز و زمستان ۱۴۰۵",
    title: ["استایلی که", "شبیه خودت", "است."],
    text: "آنا گالری؛ از کرمان، برای خانم‌هایی که استایلشان را جدی می‌گیرند. پوشاک، کیف و اکسسوری بانوان، با سلیقه و دقت انتخاب‌شده.",
    cta: { label: "ورود به فروشگاه", href: "/shop" },
    bg: "bg-[#e6f4f2]",
    arch: "bg-turq-400",
    accent: "text-turq-600",
    button: "bg-turq-600 hover:bg-turq-700",
  },
  {
    photo: "photo-1612336307429-8a898d10e223",
    label: "پیراهن و مجلسی",
    eyebrow: "برای شب‌های خاص",
    title: ["برای مهمانی‌هایی", "که دیده", "می‌شوی."],
    text: "از ماکسی‌های رمانتیک تا لباس‌های مجلسی آبشاری؛ انتخابی خاص برای مهمانی، شبیه حال‌وهوای خودت.",
    cta: { label: "مشاهده پیراهن و مجلسی", href: "/shop?category=dresses" },
    bg: "bg-[#f7ecea]",
    arch: "bg-[#e9cfca]",
    accent: "text-[#b43a4f]",
    button: "bg-[#b43a4f] hover:bg-[#9a2f42]",
  },
  {
    photo: "photo-1594223274512-ad4803739b7c",
    label: "کیف و اکسسوری",
    eyebrow: "کیف و اکسسوری",
    title: ["جزئیاتی که", "استایلت را", "کامل می‌کنند."],
    text: "کیف‌های دستی چرم، کلاچ‌های مجلسی و اکسسوری‌های ظریف؛ همراه هر روز و هر مهمانی.",
    cta: { label: "خرید کیف", href: "/shop?category=bags" },
    bg: "bg-bone-200",
    arch: "bg-bone-300",
    accent: "text-turq-700",
    button: "bg-ink hover:bg-turq-900",
  },
  {
    photo: "photo-1539109136881-3be0616acf4b",
    label: "مانتو و پالتو",
    eyebrow: "مانتو، کت و پالتو",
    title: ["گرم بمان،", "شیک", "بمان."],
    text: "پالتوهای بلند و کت‌های خوش‌دوخت برای روزهای سرد؛ از کرمان تا هر جای ایران.",
    cta: { label: "مشاهده پالتوها", href: "/shop?category=outerwear" },
    bg: "bg-[#e8eff6]",
    arch: "bg-[#bcd3e8]",
    accent: "text-[#2f6496]",
    button: "bg-[#2f6496] hover:bg-[#25507a]",
  },
];

const DURATION = 6500; // ms per slide

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const s = SLIDES[index];

  const go = useCallback((i: number) => setIndex((i + SLIDES.length) % SLIDES.length), []);

  return (
    <section
      className={clsx("relative overflow-hidden transition-colors duration-700", s.bg)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="معرفی آنا گالری"
    >
      <div className="container-x grid items-center gap-8 py-8 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-10">
        {/* text — re-mounted per slide so it animates in with the new photo */}
        <div key={index} className="order-2 lg:order-none">
          <p className={clsx("flex items-center gap-3 text-sm font-bold animate-fade-up", s.accent)}>
            <span className="h-px w-10 bg-current" />
            {s.eyebrow}
          </p>
          <h1
            className="mt-5 text-[2.6rem] leading-[1.3] font-black text-ink animate-fade-up sm:text-6xl sm:leading-[1.25] xl:text-7xl xl:leading-[1.2]"
            style={{ animationDelay: "80ms" }}
          >
            {s.title[0]}
            <br />
            <span className={s.accent}>{s.title[1]}</span> {s.title[2]}
          </h1>
          <p className="mt-6 max-w-md text-base leading-8 text-ink-soft animate-fade-up sm:text-lg sm:leading-9" style={{ animationDelay: "160ms" }}>
            {s.text}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 animate-fade-up" style={{ animationDelay: "240ms" }}>
            <Link href={s.cta.href} className={clsx("btn px-8 py-4 text-base text-white shadow-soft", s.button)}>
              {s.cta.label}
              <ArrowLeft className="size-4" />
            </Link>
            <Link href="/shop?sort=newest" className="btn px-6 py-4 text-base text-ink hover:bg-white/60">
              جدیدترین‌ها
            </Link>
          </div>
        </div>

        {/* photo */}
        <div className="relative order-1 mx-auto w-full max-w-md lg:order-none lg:max-w-none">
          <div className={clsx("relative mx-auto aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-4xl transition-colors duration-700 max-lg:max-h-[62vh] lg:h-[min(64vh,600px)] lg:w-auto", s.arch)}>
            {SLIDES.map((sl, i) => (
              <Image
                key={sl.photo}
                src={img(sl.photo)}
                alt={sl.label}
                fill
                preload={i === 0}
                sizes="(min-width:1024px) 48vw, 90vw"
                className={clsx(
                  "object-cover transition-[opacity,transform] duration-[1200ms] ease-out",
                  i === index ? "scale-100 opacity-100" : "scale-110 opacity-0",
                )}
              />
            ))}
          </div>
          <div className="absolute bottom-6 -right-2 flex items-center gap-3 rounded-2xl bg-white/90 p-3 pl-5 shadow-soft backdrop-blur sm:-right-6">
            <span className={clsx("grid size-10 place-items-center rounded-full bg-bone-100", s.accent)}>
              <MapPin className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">از کرمان</p>
              <p className="text-xs text-ink-soft">ارسال به سراسر ایران</p>
            </div>
          </div>
          <p className="absolute top-8 -left-1 font-display text-lg font-bold text-ink/70 sm:-left-4" dir="ltr">
            {String(index + 1).padStart(2, "0")} <span className="text-ink/30">/ {String(SLIDES.length).padStart(2, "0")}</span>
          </p>
        </div>
      </div>

      {/* slide picker: thumbnails with progress */}
      <div className="container-x pb-8 lg:pb-10">
        <div className="flex items-center gap-3">
          <button onClick={() => go(index - 1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/60 hover:bg-white" aria-label="اسلاید قبلی">
            <ChevronRight className="size-5" />
          </button>
          <div className="no-scrollbar flex flex-1 gap-3 overflow-x-auto">
            {SLIDES.map((sl, i) => (
              <button
                key={sl.photo}
                onClick={() => go(i)}
                aria-label={sl.label}
                aria-current={i === index}
                className={clsx(
                  "group flex min-w-40 flex-1 items-center gap-3 rounded-2xl p-2 pl-4 text-right transition",
                  i === index ? "bg-white shadow-card" : "bg-white/40 hover:bg-white/70",
                )}
              >
                <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-xl bg-bone-300">
                  <Image src={img(sl.photo, 200)} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] text-ink-soft">{faNum(String(i + 1).padStart(2, "0"))}</span>
                  <span className={clsx("block truncate text-sm font-bold", i === index ? "text-ink" : "text-ink-soft")}>{sl.label}</span>
                  <span className="mt-1.5 block h-0.5 overflow-hidden rounded-full bg-ink/10">
                    {i === index && (
                      <span
                        key={index}
                        className={clsx("block h-full rounded-full animate-progress motion-reduce:animate-none", s.button.split(" ")[0])}
                        style={{ animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" }}
                        onAnimationEnd={() => go(index + 1)}
                      />
                    )}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <button onClick={() => go(index + 1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/60 hover:bg-white" aria-label="اسلاید بعدی">
            <ChevronLeft className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
