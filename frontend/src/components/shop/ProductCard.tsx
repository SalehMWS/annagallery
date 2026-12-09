import Link from "next/link";
import clsx from "clsx";
import { SmartImage } from "@/components/ui/SmartImage";
import { discountPercent, faNum, toman } from "@/lib/format";
import type { ProductCard as P } from "@/lib/types";

export function Price({ price, compare, size = "md" }: { price: number; compare: number | null; size?: "md" | "lg" }) {
  const off = discountPercent(price, compare);
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span className={clsx("font-black text-ink", size === "lg" ? "text-2xl" : "text-sm sm:text-[15px]")}>{toman(price)}</span>
      {off > 0 && (
        <>
          <span className={clsx("text-ink-soft/60 line-through decoration-rose/60", size === "lg" ? "text-base" : "text-xs")}>{faNum(compare!)}</span>
          {size === "lg" && <span className="rounded-full bg-rose/10 px-2.5 py-1 text-xs font-bold text-rose">{faNum(off)}٪ تخفیف</span>}
        </>
      )}
    </div>
  );
}

export function ProductCard({ p, priority = false }: { p: P; priority?: boolean }) {
  const off = discountPercent(p.price, p.compare_at_price);
  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-bone-200 sm:rounded-3xl">
        <SmartImage
          src={p.images[0]}
          alt={p.name}
          fill
          preload={priority}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={clsx(
            "object-cover transition duration-700 ease-out group-hover:scale-105",
            p.images[1] && "group-hover:opacity-0",
            !p.in_stock && "grayscale-[60%]",
          )}
        />
        {p.images[1] && (
          <SmartImage src={p.images[1]} alt="" fill sizes="25vw" className="object-cover opacity-0 transition duration-700 group-hover:opacity-100" />
        )}
        <div className="absolute inset-x-2 top-2 flex items-start justify-between sm:inset-x-3 sm:top-3">
          <div className="flex flex-col gap-1.5">
            {off > 0 && <span className="rounded-full bg-rose px-2.5 py-1 text-[11px] font-bold text-white shadow">{faNum(off)}٪</span>}
            {p.is_featured && off === 0 && (
              <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-turq-700 shadow-sm backdrop-blur">منتخب</span>
            )}
          </div>
        </div>
        {!p.in_stock && (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-ink/80 py-2 text-center text-xs font-semibold text-white backdrop-blur">ناموجود</span>
        )}
        {p.in_stock && (
          <span className="absolute inset-x-3 bottom-3 hidden translate-y-3 rounded-full bg-white/95 py-2.5 text-center text-xs font-bold text-ink opacity-0 shadow-sm backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:block">
            مشاهده و خرید
          </span>
        )}
      </div>
      <div className="mt-2.5 space-y-1 px-0.5 sm:mt-3.5 sm:space-y-1.5 sm:px-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[11px] text-ink-soft sm:text-xs">{p.category?.name}</p>
          <div className="flex -space-x-1 space-x-reverse">
            {p.colors.slice(0, 4).map((c) => (
              <span key={c.name} title={c.name} className="size-3.5 rounded-full ring-2 ring-bone-100" style={{ background: c.hex }} />
            ))}
          </div>
        </div>
        <h3 className="line-clamp-1 text-sm font-semibold text-ink sm:text-base transition group-hover:text-turq-700">{p.name}</h3>
        <Price price={p.price} compare={p.compare_at_price} />
      </div>
    </Link>
  );
}

/** `rail`: swipeable row on phones, grid from tablet up. */
export function ProductGrid({ products, priorityCount = 0, rail = false }: { products: P[]; priorityCount?: number; rail?: boolean }) {
  if (rail)
    return (
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-x-4 sm:gap-y-10 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-x-6">
        {products.map((p, i) => (
          <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-auto">
            <ProductCard p={p} priority={i < priorityCount} />
          </div>
        ))}
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <ProductCard key={p.id} p={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] rounded-2xl bg-bone-200 sm:rounded-3xl" />
      <div className="mt-4 h-3 w-1/3 rounded bg-bone-200" />
      <div className="mt-2 h-4 w-2/3 rounded bg-bone-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-bone-200" />
    </div>
  );
}

export function GridSkeleton({ n = 8 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-6">
      {Array.from({ length: n }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
