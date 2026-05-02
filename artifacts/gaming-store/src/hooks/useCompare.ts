import { useState, useEffect, useCallback } from "react";

const KEY = "tg_compare";
const MAX = 3;

export function useCompare() {
  const [ids, setIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids]);

  const toggle = useCallback((id: number) => {
    setIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX) return prev;
      return [...prev, id];
    });
  }, []);

  const has = useCallback((id: number) => ids.includes(id), [ids]);
  const clear = useCallback(() => setIds([]), []);
  const isFull = ids.length >= MAX;

  return { ids, toggle, has, clear, isFull, count: ids.length };
}
