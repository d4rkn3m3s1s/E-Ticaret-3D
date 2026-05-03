import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, BarChart2 } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const FALLBACK = "/images/placeholder.png";

export interface CompareProduct {
  id: number;
  name: string;
  price: number;
  imageUrl?: string | null;
}

interface Props {
  products: CompareProduct[];
  onRemove: (id: number) => void;
  onClear: () => void;
}

export function CompareProductsBar({ products, onRemove, onClear }: Props) {
  const ids = products.map(p => p.id).join(",");

  return (
    <AnimatePresence>
      {products.length >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4"
        >
          <div className="border border-white/10 bg-[#0a0a0a]/98 backdrop-blur-2xl p-3 flex items-center gap-3"
            style={{ clipPath: clip(12), boxShadow: "0 20px 60px rgba(0,0,0,0.95)" }}>
            <BarChart2 className="h-4 w-4 text-primary/50 shrink-0" />
            <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto pb-0.5">
              {products.map(p => (
                <div key={p.id} className="flex items-center gap-1.5 border border-white/6 bg-white/2 px-2 py-1 shrink-0"
                  style={{ clipPath: clip(5) }}>
                  <div className="w-7 h-7 overflow-hidden bg-black/50 shrink-0" style={{ clipPath: clip(3) }}>
                    <img src={p.imageUrl || FALLBACK} alt={p.name}
                      onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                      className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-[7px] font-mono text-white/40 max-w-[80px] truncate">{p.name}</div>
                    <div className="text-[7px] font-mono font-black text-primary/70">₺{p.price.toLocaleString()}</div>
                  </div>
                  <button onClick={() => onRemove(p.id)} className="text-white/15 hover:text-white/40 transition-colors ml-1">
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
              {products.length < 4 && Array.from({ length: 4 - products.length }).map((_, i) => (
                <div key={`empty-${i}`} className="flex items-center justify-center w-20 h-9 border border-dashed border-white/6"
                  style={{ clipPath: clip(5) }}>
                  <span className="text-[6px] font-mono text-white/10">Ekle</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={onClear}
                className="text-[7px] font-mono text-white/15 hover:text-white/40 transition-colors px-2 py-1">
                Temizle
              </button>
              <Link href={`${BASE}/compare?ids=${ids}`}>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/80 hover:bg-primary text-black text-[8px] font-mono font-black uppercase tracking-wider transition-colors cursor-pointer"
                  style={{ clipPath: clip(5) }}>
                  Karşılaştır <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
