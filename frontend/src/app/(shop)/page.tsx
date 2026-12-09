import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Sparkles, MapPin } from "lucide-react";
import { getCategories, getProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/shop/ProductCard";
import { faNum } from "@/lib/format";

const U = (id: string, w = 1200) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

export default async function HomePage() {
  const [categories, newest, featured, sale] = await Promise.all([
    getCategories(),
    getProducts({ sort: "newest", page_size: 8 }),
    getProducts({ featured: true, sort: "popular", page_size: 4 }),
    getProducts({ on_sale: true, sort: "discount", page_size: 4 }),
  ]);
  const total = categories.reduce((n, c) => n + c.product_count, 0);

  return (
    <>
      <Hero total={total} />
      <Categories categories={categories} />
      <Intro />

      <Section eyebrow="New In" title="تازه‌ترین‌های آنا گالری" href="/shop?sort=newest">
        <ProductGrid products={newest.items} />
      </Section>

      <BagsBanner />

      {featured.items.length > 0 && (
        <Section eyebrow="Editor's Pick" title="منتخب استایلیست" href="/shop?featured=true">
          <ProductGrid products={featured.items} />
        </Section>
      )}

      {sale.items.length > 0 && (
        <Section eyebrow="Sale" title="پیشنهادهای ویژه" href="/shop?on_sale=true" accent>
          <ProductGrid products={sale.items} />
        </Section>
      )}

      <AboutTeaser />
    </>
  );
}

function Hero({ total }: { total: number }) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/3 size-[36rem] rounded-full bg-turq-200/40 blur-3xl" />
      <div className="container-x relative grid items-center gap-12 py-12 lg:grid-cols-2 lg:py-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-turq-200 bg-white/70 px-4 py-1.5 text-xs font-semibold text-turq-700 backdrop-blur">
            <Sparkles className="size-3.5" />
            کالکشن پاییز و زمستان ۱۴۰۵
          </span>
          <h1 className="mt-6 text-4xl leading-[1.35] font-black text-ink sm:text-5xl lg:text-6xl lg:leading-[1.3]">
            استایلی که
            <br />
            <span className="relative inline-block text-turq-600">
              شبیه خودت
              <svg viewBox="0 0 300 20" className="absolute -bottom-2 right-0 w-full text-turq-300" preserveAspectRatio="none" aria-hidden>
                <path d="M2 14C60 4 140 2 298 10" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>{" "}
            است.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-9 text-ink-soft">
            آنا گالری؛ از کرمان، برای خانم‌هایی که استایلشان را جدی می‌گیرند. پوشاک، کیف و اکسسوری بانوان، با سلیقه و دقت انتخاب‌شده.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary px-8 py-4 text-base">
              ورود به فروشگاه
              <ArrowLeft className="size-4" />
            </Link>
            <Link href="/shop?sort=newest" className="btn-outline px-8 py-4 text-base">
              جدیدترین‌ها
            </Link>
          </div>
          <dl className="mt-12 flex gap-10">
            {[
              [total ? `${faNum(total)}+` : "۴۵+", "محصول منتخب"],
              ["۷ روز", "ضمانت تعویض"],
              ["۳۱", "استان، ارسال سراسری"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="text-2xl font-black text-ink">{v}</dt>
                <dd className="mt-1 text-xs text-ink-soft">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-4xl bg-turq-300 shadow-soft">
            <Image src={U("photo-1509631179647-0177331693ae")} alt="کالکشن جدید آنا گالری" fill preload sizes="(min-width:1024px) 45vw, 90vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 -right-4 w-40 overflow-hidden rounded-3xl border-4 border-bone-100 shadow-soft sm:-right-10 sm:w-52">
            <div className="relative aspect-square">
              <Image src={U("photo-1594223274512-ad4803739b7c", 500)} alt="کیف فیروزه‌ای" fill sizes="210px" className="object-cover" />
            </div>
          </div>
          <div className="absolute top-10 -left-3 flex items-center gap-3 rounded-2xl bg-white/90 p-3 pl-5 shadow-soft backdrop-blur sm:-left-8">
            <span className="grid size-10 place-items-center rounded-full bg-turq-50 text-turq-600">
              <MapPin className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">از کرمان</p>
              <p className="text-xs text-ink-soft">به سراسر ایران</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Categories({ categories }: { categories: Awaited<ReturnType<typeof getCategories>> }) {
  if (!categories.length) return null;
  return (
    <section className="container-x py-16">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="eyebrow">Categories</p>
          <h2 className="mt-2 text-2xl font-black sm:text-3xl">دسته‌بندی‌ها</h2>
        </div>
      </div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-7">
        {categories.map((c) => (
          <Link key={c.id} href={`/shop?category=${c.slug}`} className="group w-32 shrink-0 snap-start text-center sm:w-auto">
            <div className="relative mx-auto aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl bg-bone-200 ring-1 ring-bone-300 transition duration-500 group-hover:ring-4 group-hover:ring-turq-300">
              {c.image && <Image src={c.image} alt={c.name} fill sizes="(min-width:1024px) 14vw, 128px" className="object-cover transition duration-700 group-hover:scale-110" />}
            </div>
            <p className="mt-3 text-sm font-bold transition group-hover:text-turq-700">{c.name}</p>
            <p className="text-xs text-ink-soft">{faNum(c.product_count)} محصول</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className="container-x">
      <div className="relative overflow-hidden rounded-4xl bg-white px-6 py-14 text-center shadow-card sm:px-16 lg:py-20">
        <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-turq-50" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-bone-200/70" />
        <div className="relative mx-auto max-w-3xl">
          <p className="font-display text-sm font-semibold tracking-[0.4em] text-turq-600" dir="ltr">
            ANNA GALLERY · KERMAN
          </p>
          <h2 className="mt-5 text-2xl leading-[1.7] font-black sm:text-3xl">
            آنا گالری؛ از کرمان، برای خانم‌هایی که <span className="text-turq-600">استایلشان را جدی می‌گیرند.</span>
          </h2>
          <p className="mt-6 text-base leading-9 text-ink-soft sm:text-lg sm:leading-10">
            اینجا مجموعه‌ای از پوشاک، کیف و اکسسوری بانوان را با سلیقه و دقت انتخاب کرده‌ایم تا بتوانی برای روزمرگی، مهمانی یا هر حال‌وهوای تازه‌ای،
            چیزی شبیه خودت پیدا کنی. در آنا گالری دنبال تنوع، کیفیت و استایلی هستیم که حس خوب را به روزت اضافه کند.
          </p>
          <Link href="/about" className="btn-ghost mt-6 text-turq-700">
            بیشتر درباره ما
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Section({
  eyebrow,
  title,
  href,
  accent,
  children,
}: {
  eyebrow: string;
  title: string;
  href: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="container-x pt-20">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className={accent ? "eyebrow text-rose!" : "eyebrow"} dir="ltr">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-black sm:text-3xl">{title}</h2>
        </div>
        <Link href={href} className="group flex shrink-0 items-center gap-1.5 text-sm font-semibold text-turq-700">
          مشاهده همه
          <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
        </Link>
      </div>
      {children}
    </section>
  );
}

function BagsBanner() {
  return (
    <section className="container-x pt-20">
      <div className="grid overflow-hidden rounded-4xl bg-turq-700 lg:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-center p-8 text-bone-50 sm:p-14">
          <p className="font-display text-sm tracking-[0.35em] text-turq-200" dir="ltr">
            BAGS &amp; ACCESSORIES
          </p>
          <h2 className="mt-4 text-3xl leading-[1.5] font-black sm:text-4xl">
            جزئیاتی که
            <br />
            استایلت را کامل می‌کنند
          </h2>
          <p className="mt-5 max-w-md leading-8 text-turq-100/85">از کیف دستی چرم تا گردنبند مروارید؛ انتخاب‌هایی برای هر روز و هر مهمانی.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop?category=bags" className="btn bg-bone-50 text-ink hover:bg-white">
              خرید کیف
            </Link>
            <Link href="/shop?category=accessories" className="btn border border-white/30 text-bone-50 hover:bg-white/10">
              اکسسوری‌ها
            </Link>
          </div>
        </div>
        <div className="grid min-h-72 grid-cols-2 gap-3 p-3 lg:min-h-[28rem]">
          {["photo-1584917865442-de89df76afd3", "photo-1515562141207-7a88fb7ce338", "photo-1590874103328-eac38a683ce7", "photo-1535632066927-ab7c9ab60908"].map(
            (id, i) => (
              <div key={id} className={`relative overflow-hidden ${i % 3 === 0 ? "rounded-t-full rounded-b-3xl" : "rounded-3xl"}`}>
                <Image src={U(id, 600)} alt="" fill sizes="(min-width:1024px) 22vw, 45vw" className="object-cover transition duration-700 hover:scale-105" />
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

function AboutTeaser() {
  return (
    <section className="container-x pt-24">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="relative mx-auto aspect-[5/4] w-full overflow-hidden rounded-4xl">
          <Image src={U("photo-1558769132-cb1aea458c5e")} alt="آنا گالری" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <p className="eyebrow" dir="ltr">
            Our Story
          </p>
          <h2 className="mt-3 text-3xl font-black">درباره آنا گالری</h2>
          <p className="mt-6 leading-9 text-ink-soft">
            آنا گالری از علاقه به استایل و سلیقهٔ خانم‌ها شکل گرفت؛ از این‌که هر خانم بتواند لباس، کیف و اکسسوری‌هایی پیدا کند که واقعاً شبیه خودش باشد. ما در
            کرمان مجموعه‌ای از پوشاک و اکسسوری بانوان را با دقت انتخاب می‌کنیم؛ نه صرفاً برای فروش، بلکه برای این‌که هر انتخاب، به استایل و حال‌وهوای صاحبش
            نزدیک باشد.
          </p>
          <Link href="/about" className="btn-dark mt-8">
            داستان ما
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
