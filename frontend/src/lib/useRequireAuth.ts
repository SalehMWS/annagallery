"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/store/auth";
import { useMounted } from "./hooks";

/** Redirects to /login (or home for non-admins) once the persisted session is known. */
export function useRequireAuth({ admin = false } = {}) {
  const mounted = useMounted();
  const { token, user, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!mounted) return;
    if (!token) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (admin && user && !user.is_admin) router.replace("/");
  }, [mounted, token, user, admin, router, pathname]);

  useEffect(() => {
    if (mounted && token) refresh();
  }, [mounted, token, refresh]);

  const ready = mounted && !!token && !!user && (!admin || user.is_admin);
  return { ready, token: token ?? "", user };
}
