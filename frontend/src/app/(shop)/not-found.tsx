import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <p className="font-display text-8xl font-bold text-turq-200" dir="ltr">
        404
      </p>
      <h1 className="mt-4 text-2xl font-black">صفحه‌ای که دنبالش بودی پیدا نشد</h1>
      <p className="mt-3 text-ink-soft">شاید این محصول دیگر موجود نیست یا آدرس اشتباه وارد شده است</p>
      <div className="mt-8 flex gap-3">
        <Link href="/shop" className="btn-primary">
          رفتن به فروشگاه
        </Link>
        <Link href="/home" className="btn-outline">
          صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
