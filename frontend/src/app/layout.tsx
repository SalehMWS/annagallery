import type { Metadata, Viewport } from "next";
import { Vazirmatn, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const vazir = Vazirmatn({ variable: "--font-vazir", subsets: ["arabic", "latin"], display: "swap" });
const serif = Cormorant_Garamond({ variable: "--font-serif", subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "آنا گالری | پوشاک، کیف و اکسسوری بانوان", template: "%s | آنا گالری" },
  description:
    "آنا گالری؛ از کرمان، برای خانم‌هایی که استایلشان را جدی می‌گیرند. مجموعه‌ای از پوشاک، کیف و اکسسوری بانوان که با سلیقه و دقت انتخاب شده‌اند",
  openGraph: { locale: "fa_IR", siteName: "آنا گالری", type: "website" },
};

export const viewport: Viewport = { themeColor: "#15847e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={`${vazir.variable} ${serif.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
