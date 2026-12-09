"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true only after hydration — use before rendering values from localStorage-backed stores */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
