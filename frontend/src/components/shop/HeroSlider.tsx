"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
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
    title: ["استایلی که", "شبیه خودت", "است"],
    text: "آنا گالری؛ از کرمان، برای خانم‌هایی که استایلشان را جدی می‌گیرند. پوشاک، کیف و اکسسوری بانوان، با سلیقه و دقت انتخاب‌شده",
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
    title: ["برای مهمانی‌هایی", "که دیده", "می‌شوی"],
    text: "از ماکسی‌های رمانتیک تا لباس‌های مجلسی آبشاری؛ انتخابی خاص برای مهمانی، شبیه حال‌وهوای خودت",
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
    title: ["جزئیاتی که", "استایلت را", "کامل می‌کنند"],
    text: "کیف‌های دستی چرم، کلاچ‌های مجلسی و اکسسوری‌های ظریف؛ همراه هر روز و هر مهمانی",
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
    title: ["گرم بمان،", "شیک", "بمان"],
    text: "پالتوهای بلند و کت‌های خوش‌دوخت برای روزهای سرد؛ از کرمان تا هر جای ایران",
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
  const touchX = useRef<number | null>(null);
  const s = SLIDES[index];

  const go = useCallback((i: number) => setIndex((i + SLIDES.length) % SLIDES.length), []);

  // one progress bar drives autoplay; the hidden variant (display:none) never fires
  const progress = (extra?: string) => (
    <span
      key={index}
      className={clsx("block h-full rounded-full animate-progress motion-reduce:animate-none", s.button.split(" ")[0], extra)}
      style={{ animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" }}
      onAnimationEnd={() => go(index + 1)}
    />
  );

  return (
    <section
      className={clsx("relative -mt-[4.25rem] touch-pan-y overflow-hidden pt-[4.25rem] transition-colors duration-700 md:-mt-20 md:pt-20", s.bg)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(index + (dx > 0 ? 1 : -1)); // RTL: swipe right → next
      }}
      aria-roledescription="carousel"
      aria-label="معرفی آنا گالری"
    >
      <div className="container-x grid items-center gap-6 pt-5 pb-8 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-10">
        {/* text — re-mounted per slide so it animates in with the new photo */}
        <div key={index} className="order-2 text-center lg:order-none lg:text-right">
          <p className={clsx("flex items-center justify-center gap-3 text-xs font-bold animate-fade-up sm:text-sm lg:justify-start", s.accent)}>
            <span className="h-px w-8 bg-current sm:w-10" />
            {s.eyebrow}
            <span className="h-px w-8 bg-current lg:hidden" />
          </p>
          <h1
            className="mt-4 text-[2.15rem] leading-[1.35] font-black text-ink animate-fade-up sm:mt-5 sm:text-6xl sm:leading-[1.25] xl:text-7xl xl:leading-[1.2]"
            style={{ animationDelay: "80ms" }}
          >
            {s.title[0]}
            <br />
            <span className={s.accent}>{s.title[1]}</span> {s.title[2]}
          </h1>
          <p
            className="mx-auto mt-4 max-w-md text-sm leading-7 text-ink-soft animate-fade-up sm:mt-6 sm:text-lg sm:leading-9 lg:mx-0"
            style={{ animationDelay: "160ms" }}
          >
            {s.text}
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 animate-fade-up sm:mt-8 sm:gap-3 lg:justify-start" style={{ animationDelay: "240ms" }}>
            <Link href={s.cta.href} className={clsx("btn px-6 py-3.5 text-white shadow-soft sm:px-8 sm:py-4 sm:text-base", s.button)}>
              {s.cta.label}
              <ArrowLeft className="size-4" />
            </Link>
            <Link href="/shop?sort=newest" className="btn px-4 py-3.5 text-ink hover:bg-white/60 sm:px-6 sm:py-4 sm:text-base">
              جدیدترین‌ها
            </Link>
          </div>
        </div>

        {/* photo */}
        <div className="relative order-1 mx-auto w-full max-w-md lg:order-none lg:max-w-none">
          <div
            className={clsx(
              "relative mx-auto aspect-[4/5] h-[min(40svh,380px)] overflow-hidden rounded-t-[999px] rounded-b-4xl transition-colors duration-700 sm:h-[min(56svh,520px)] lg:h-[min(64vh,600px)]",
              s.arch,
            )}
          >
            {SLIDES.map((sl, i) => (
              <Image
                key={sl.photo}
                src={img(sl.photo)}
                alt={sl.label}
                fill
                preload={i === 0}
                sizes="(min-width:1024px) 40vw, 80vw"
                className={clsx(
                  "object-cover transition-[opacity,transform] duration-[1200ms] ease-out",
                  i === index ? "scale-100 opacity-100" : "scale-110 opacity-0",
                )}
              />
            ))}
          </div>
          <div className="absolute right-0 bottom-5 flex items-center gap-2.5 rounded-2xl bg-white/90 p-2.5 pl-4 shadow-soft backdrop-blur sm:bottom-6 sm:-right-6 sm:gap-3 sm:p-3 sm:pl-5">
            <span className={clsx("grid size-8 place-items-center rounded-full bg-bone-100 sm:size-10", s.accent)}>
              <MapPin className="size-4 sm:size-5" />
            </span>
            <div className="text-right">
              <p className="text-xs font-bold sm:text-sm">از کرمان</p>
              <p className="text-[11px] text-ink-soft sm:text-xs">ارسال به سراسر ایران</p>
            </div>
          </div>
          <p className="absolute top-8 -left-4 hidden font-display text-lg font-bold text-ink/70 sm:block" dir="ltr">
            {String(index + 1).padStart(2, "0")} <span className="text-ink/30">/ {String(SLIDES.length).padStart(2, "0")}</span>
          </p>

          {/* phones: story-style progress segments */}
          <div className="mx-auto mt-5 flex w-44 gap-1.5 lg:hidden">
            {SLIDES.map((sl, i) => (
              <button key={sl.photo} onClick={() => go(i)} aria-label={sl.label} aria-current={i === index} className="flex-1 py-2">
                <span className="block h-1 overflow-hidden rounded-full bg-ink/15">
                  {i < index && <span className={clsx("block h-full", s.button.split(" ")[0])} />}
                  {i === index && progress()}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* desktop: thumbnails with progress */}
      <div className="container-x hidden pb-10 lg:block">
        <div className="flex items-center gap-3">
          <button onClick={() => go(index - 1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/60 hover:bg-white" aria-label="اسلاید قبلی">
            <ChevronRight className="size-5" />
          </button>
          <div className="flex flex-1 gap-3">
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
                  <span className="mt-1.5 block h-0.5 overflow-hidden rounded-full bg-ink/10">{i === index && progress()}</span>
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
