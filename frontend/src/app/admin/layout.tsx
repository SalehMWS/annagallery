import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: { default: "پنل مدیریت", template: "%s | مدیریت آنا گالری" }, robots: { index: false } };

function Spinner() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="size-10 animate-spin rounded-full border-4 border-turq-200 border-t-turq-600" />
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // the admin area is fully client-rendered behind the auth check
  return (
    <Suspense fallback={<Spinner />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
