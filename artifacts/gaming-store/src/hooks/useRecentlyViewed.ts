import { useEffect } from "react";

const KEY = "tg_recently_viewed";
const MAX = 6;

export function useTrackProduct(productId: number | undefined) {
  useEffect(() => {
    if (!productId) return;
    try {
      const prev: number[] = JSON.parse(localStorage.getItem(KEY) || "[]");
      const next = [productId, ...prev.filter((x) => x !== productId)].slice(0, MAX);
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, [productId]);
}

export function getRecentlyViewed(): number[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
