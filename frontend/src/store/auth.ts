"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type AuthState = {
  token: string | null;
  user: User | null;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
  refresh: () => Promise<void>;
};

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setSession: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null }),
      refresh: async () => {
        const token = get().token;
        if (!token) return;
        try {
          set({ user: await api<User>("/api/auth/me", { token }) });
        } catch (e) {
          if ((e as { status?: number }).status === 401) set({ token: null, user: null });
        }
      },
    }),
    { name: "anna-auth" },
  ),
);
