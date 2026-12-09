import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { getProduct, getRelated } from "@/lib/catalog";
import { GridSkeleton, Price, ProductGrid } from "@/components/shop/ProductCard";
import { Gallery } from "@/components/shop/Gallery";
import { PurchasePanel } from "@/components/shop/PurchasePanel";
import { faNum } from "@/lib/format";

export async function generateMetadata(props: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProduct(decodeURIComponent(slug));
  if (!p) return { title: "محصول پیدا نشد" };
  return {
    title: p.name,
    description: p.description.slice(0, 160),
    openGraph: { title: p.name, description: p.description.slice(0, 160), images: p.images.slice(0, 1) },
  };
}

export default function ProductPage(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={props.params} />
    </Suspense>
  );
}

async function ProductView({ params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeURIComponent((await params).slug);
  const p = await getProduct(slug);
  if (!p) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images,
    description: p.description,
    category: p.category?.name,
    brand: { "@type": "Brand", name: "آنا گالری" },
    offers: {
      "@type": "Offer",
      priceCurrency: "IRR",
      price: p.price * 10,
      availability: p.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-x pb-8 sm:pt-8">
        <nav className="hidden flex-wrap items-center gap-1.5 text-xs text-ink-soft" aria-label="مسیر">
          <Link href="/home" className="hover:text-turq-700">
            خانه
          </Link>
          <ChevronLeft className="size-3" />
          <Link href="/shop" className="hover:text-turq-700">
            فروشگاه
          </Link>
          {p.category && (
            <>
              <ChevronLeft className="size-3" />
              <Link href={`/shop?category=${p.category.slug}`} className="hover:text-turq-700">
                {p.category.name}
              </Link>
            </>
          )}
          <ChevronLeft className="size-3" />
          <span className="text-ink">{p.name}</span>
        </nav>

        <div className="grid gap-6 sm:mt-6 sm:gap-10 lg:grid-cols-2 lg:gap-16">
          <Gallery images={p.images} name={p.name} />

          <div className="lg:py-4">
            {p.category && (
              <Link href={`/shop?category=${p.category.slug}`} className="eyebrow hover:text-turq-800">
                {p.category.name}
              </Link>
            )}
            <h1 className="mt-2 text-2xl leading-tight font-black sm:mt-3 sm:text-3xl lg:text-4xl">{p.name}</h1>
            <div className="mt-3 flex items-center gap-3 text-sm text-ink-soft">
              {p.sold_count > 0 && <span>{faNum(p.sold_count)} نفر این محصول را خریده‌اند</span>}
            </div>
            <div className="mt-4 sm:mt-6">
              <Price price={p.price} compare={p.compare_at_price} size="lg" />
            </div>
            <p className="mt-4 text-sm leading-8 text-ink-soft sm:mt-6 sm:text-base">{p.description}</p>

            <PurchasePanel product={p} />

            <div className="mt-8 grid grid-cols-3 gap-2 border-t border-bone-200 pt-6 sm:gap-3 sm:pt-8">
              {[
                { icon: Truck, t: "ارسال از کرمان", s: "به سراسر ایران" },
                { icon: RefreshCw, t: "۷ روز", s: "ضمانت تعویض" },
                { icon: ShieldCheck, t: "تضمین کیفیت", s: "انتخاب و بررسی‌شده" },
              ].map(({ icon: Icon, t, s }) => (
                <div key={t} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 text-center sm:gap-2 sm:p-4">
                  <Icon className="size-5 text-turq-600" />
                  <p className="text-xs font-bold sm:text-sm">{t}</p>
                  <p className="text-[11px] leading-5 text-ink-soft sm:text-xs">{s}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 divide-y divide-bone-200 rounded-3xl border border-bone-200 bg-white sm:mt-8">
              <Accordion title="راهنمای انتخاب سایز">
                <table className="w-full text-center text-sm">
                  <thead className="text-ink-soft">
                    <tr>
                      {["سایز", "دور سینه", "دور کمر", "دور باسن"].map((h) => (
                        <th key={h} className="py-2 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="font-medium">
                    {[
                      ["S", "۸۸", "۷۰", "۹۴"],
                      ["M", "۹۲", "۷۴", "۹۸"],
                      ["L", "۹۸", "۸۰", "۱۰۴"],
                      ["XL", "۱۰۴", "۸۶", "۱۱۰"],
                    ].map((r) => (
                      <tr key={r[0]} className="border-t border-bone-100">
                        {r.map((c, i) => (
                          <td key={i} className="py-2">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-xs text-ink-soft">اندازه‌ها به سانتی‌متر است. برای مشاوره سایز با ما در تماس باشید</p>
              </Accordion>
              <Accordion title="ارسال و تعویض">
                <ul className="list-inside list-disc space-y-2 text-sm leading-7 text-ink-soft">
                  <li>ارسال سفارش‌ها از کرمان، طی ۱ تا ۴ روز کاری به سراسر ایران</li>
                  <li>ارسال رایگان برای خریدهای بالای ۳ میلیون تومان</li>
                  <li>تا ۷ روز پس از تحویل، امکان تعویض سایز یا مرجوعی وجود دارد (کالا استفاده‌نشده و با برچسب)</li>
                </ul>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      <section className="container-x pt-8 sm:pt-20">
        <p className="eyebrow" dir="ltr">
          You may also like
        </p>
        <h2 className="mt-1.5 mb-5 text-xl font-black sm:mt-2 sm:mb-8 sm:text-2xl">شاید این‌ها را هم بپسندی</h2>
        <Suspense fallback={<GridSkeleton n={4} />}>
          <Related slug={slug} />
        </Suspense>
      </section>
    </>
  );
}

async function Related({ slug }: { slug: string }) {
  const items = await getRelated(slug);
  return <ProductGrid products={items} rail />;
}

function Accordion({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group px-5 py-4 sm:px-6" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
        {title}
        <ChevronLeft className="size-4 transition group-open:-rotate-90" />
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-x grid animate-pulse gap-6 pb-14 sm:gap-10 sm:pt-14 lg:grid-cols-2">
      <div className="-mx-4 aspect-[4/5] bg-bone-200 sm:mx-0 sm:rounded-4xl" />
      <div className="space-y-5 py-4">
        <div className="h-3 w-24 rounded bg-bone-200" />
        <div className="h-10 w-3/4 rounded-xl bg-bone-200" />
        <div className="h-7 w-40 rounded-xl bg-bone-200" />
        <div className="h-24 rounded-2xl bg-bone-200" />
        <div className="h-14 rounded-full bg-bone-200" />
      </div>
    </div>
  );
}
