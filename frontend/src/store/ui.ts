"use client";

import { create } from "zustand";

/** Overlays shared by the header, bottom navigation and pages. */
type UIState = {
  menuOpen: boolean;
  searchOpen: boolean;
  setMenu: (open: boolean) => void;
  setSearch: (open: boolean) => void;
};

export const useUI = create<UIState>()((set) => ({
  menuOpen: false,
  searchOpen: false,
  setMenu: (menuOpen) => set({ menuOpen }),
  setSearch: (searchOpen) => set({ searchOpen }),
}));
