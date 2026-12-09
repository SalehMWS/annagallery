"use client";

import { useCallback } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";

export function useAdminApi() {
  const token = useAuth((s) => s.token);

  const call = useCallback(<T,>(path: string, init: RequestInit = {}) => api<T>(path, { ...init, token }), [token]);

  /** expire cached storefront pages after a catalog change */
  const revalidate = useCallback(async () => {
    await fetch("/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  }, [token]);

  return { call, revalidate, token };
}
