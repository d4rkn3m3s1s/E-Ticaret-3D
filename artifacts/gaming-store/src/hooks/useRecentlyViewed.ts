import { useEffect } from "react";

const KEY = "tg_recently_viewed";
const MAX = 6;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function useTrackProduct(productId: number | undefined) {
  useEffect(() => {
    if (!productId) return;
    try {
      const prev: number[] = JSON.parse(localStorage.getItem(KEY) || "[]");
      const next = [productId, ...prev.filter((x) => x !== productId)].slice(0, MAX);
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    // Also track server-side view count
    const sessionId = (() => {
      try {
        const stored = localStorage.getItem("tg_session_id");
        if (stored) return stored;
        const id = `sess_${Math.random().toString(36).slice(2, 11)}`;
        localStorage.setItem("tg_session_id", id);
        return id;
      } catch { return "anon"; }
    })();
    fetch(`${BASE}/api/products/${productId}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    }).catch(() => {});
  }, [productId]);
}

export function getRecentlyViewed(): number[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
