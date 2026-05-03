import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Category {
  id: number;
  name: string;
  slug: string;
  emoji?: string;
}

interface Props {
  categories: Category[];
  activeSlug?: string;
  onSelect?: (slug: string) => void;
}

export function CategoryPillNav({ categories, activeSlug, onSelect }: Props) {
  const [location] = useLocation();
  const current = activeSlug ?? new URLSearchParams(location.split("?")[1] ?? "").get("category") ?? "";

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
      <Link href={`${BASE}/products`}>
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={() => onSelect?.("")}
          className="shrink-0 px-3 py-1.5 border text-[8px] font-mono font-black uppercase tracking-wider cursor-pointer transition-all"
          style={{
            clipPath: clip(5),
            borderColor: !current ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
            background: !current ? "rgba(0,255,65,0.08)" : "rgba(255,255,255,0.02)",
            color: !current ? "#00ff41" : "rgba(255,255,255,0.35)",
          }}>
          Tümü
        </motion.div>
      </Link>
      {categories.map((cat, i) => {
        const active = current === cat.slug;
        return (
          <Link key={cat.id} href={`${BASE}/products?category=${cat.slug}`}>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => onSelect?.(cat.slug)}
              className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 border text-[8px] font-mono font-black uppercase tracking-wider cursor-pointer transition-all"
              style={{
                clipPath: clip(5),
                borderColor: active ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
                background: active ? "rgba(0,255,65,0.08)" : "rgba(255,255,255,0.02)",
                color: active ? "#00ff41" : "rgba(255,255,255,0.35)",
              }}>
              {cat.emoji && <span>{cat.emoji}</span>}
              {cat.name}
            </motion.div>
          </Link>
        );
      })}
    </div>
  );
}
