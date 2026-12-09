import Link from "next/link";
import clsx from "clsx";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={clsx("shrink-0", className)} aria-hidden>
      <rect width="40" height="40" rx="20" className="fill-turq-600" />
      <path d="M20 8c-5.5 0-9.5 4.4-9.5 10v14h3.2V18.3c0-3.9 2.7-7 6.3-7s6.3 3.1 6.3 7V32h3.2V18c0-5.6-4-10-9.5-10Z" className="fill-bone-100" />
      <circle cx="20" cy="22.5" r="2.6" className="fill-bone-100" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/shop" className="group flex items-center gap-2.5" aria-label="آنا گالری - فروشگاه">
      <LogoMark className="size-9 transition-transform md:size-10 duration-500 group-hover:rotate-[360deg]" />
      <span className="flex flex-col leading-none">
        <span className={clsx("text-lg font-black tracking-tight md:text-xl", light ? "text-bone-50" : "text-ink")}>آنا گالری</span>
        <span className={clsx("font-display text-[10px] font-semibold tracking-[0.32em] md:text-[11px]", light ? "text-turq-200" : "text-turq-600")} dir="ltr">
          ANNA GALLERY
        </span>
      </span>
    </Link>
  );
}
