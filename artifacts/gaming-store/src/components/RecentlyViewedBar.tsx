import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, X, ChevronRight } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const STORAGE_KEY = "tg_recently_viewed";
const FALLBACK = "/images/placeholder.png";

interface ViewedProduct {
  id: number;
  name: string;
  price: number;
  image?: string;
  slug?: string;
  viewedAt: number;
}

export function useRecentlyViewed() {
  function add(product: Omit<ViewedProduct, "viewedAt">) {
    const current: ViewedProduct[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const filtered = current.filter(p => p.id !== product.id);
    const updated = [{ ...product, viewedAt: Date.now() }, ...filtered].slice(0, 12);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  function get(): ViewedProduct[] {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  }

  function clear() {
    localStorage.removeItem(STORAGE_KEY);
  }

  return { add, get, clear };
}

export function RecentlyViewedBar() {
  const [items, setItems] = useState<ViewedProduct[]>([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    setItems(data);
  }, []);

  if (!visible || items.length === 0) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          className="py-6 border-t border-white/5 bg-[#060606]">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-white/20" />
                <span className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest">/// SON BAKILANLAR</span>
              </div>
              <div className="flex items-center gap-3">
                <Link href="/products">
                  <span className="flex items-center gap-1 text-[8px] font-mono text-white/15 hover:text-primary transition-colors">
                    Tümü <ChevronRight className="h-2.5 w-2.5" />
                  </span>
                </Link>
                <button onClick={() => setVisible(false)} className="text-white/10 hover:text-white/30 transition-colors">
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {items.slice(0, 8).map((item, i) => (
                <Link key={item.id} href={item.slug ? `/products/${item.slug}` : `/products/${item.id}`}>
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                    className="shrink-0 w-28 border border-white/5 hover:border-white/12 bg-white/1 hover:bg-white/2 transition-all cursor-pointer group overflow-hidden"
                    style={{ clipPath: clip(6) }}>
                    <div className="aspect-square bg-black/50 overflow-hidden">
                      <img src={item.image || FALLBACK}
                        onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2">
                      <div className="text-[7px] font-bold text-white/40 leading-tight line-clamp-2 group-hover:text-white/60 transition-colors">{item.name}</div>
                      <div className="text-[8px] font-mono font-black text-primary mt-0.5">₺{item.price.toLocaleString()}</div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
