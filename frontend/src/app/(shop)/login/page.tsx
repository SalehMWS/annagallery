import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/components/shop/LoginForm";

export const metadata: Metadata = { title: "ورود / ثبت‌نام", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="container-x py-6 sm:py-12">
      <div className="card mx-auto grid max-w-4xl overflow-hidden md:grid-cols-2">
        <div className="relative hidden min-h-[520px] md:block">
          <Image
            src="https://images.unsplash.com/photo-1495385794356-15371f348c31?w=900&q=80&auto=format&fit=crop"
            alt=""
            fill
            sizes="450px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-turq-950/80 via-turq-900/10 to-transparent" />
          <div className="absolute inset-x-8 bottom-8 text-bone-50">
            <p className="text-2xl font-black">به آنا گالری خوش آمدی</p>
            <p className="mt-2 text-sm leading-7 text-turq-100">برای ثبت سفارش و پیگیری خریدهایت، با شماره موبایل وارد شو</p>
          </div>
        </div>
        <div className="p-6 sm:p-12">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
