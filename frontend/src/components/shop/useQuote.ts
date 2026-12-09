"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Quote } from "@/lib/types";
import { useCart } from "@/store/cart";

/** Re-validates the cart against live stock & prices whenever its contents change. */
export function useQuote() {
  const items = useCart((s) => s.items);
  const sync = useCart((s) => s.sync);
  const [quote, setQuote] = useState<Quote | null>(null);
  const key = items.map((i) => `${i.variantId}:${i.qty}`).join(",");

  useEffect(() => {
    const lines = key ? key.split(",").map((p) => p.split(":").map(Number)) : [];
    if (!lines.length) return;
    let alive = true;
    api<Quote>("/api/orders/quote", { method: "POST", body: JSON.stringify({ items: lines.map(([variant_id, quantity]) => ({ variant_id, quantity })) }) })
      .then((q) => {
        if (!alive) return;
        setQuote(q);
        sync(q.lines);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key, sync]);

  return key ? quote : null;
}
