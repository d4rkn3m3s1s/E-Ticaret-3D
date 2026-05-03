import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitCompare, X, ArrowRight, Plus } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const FALLBACK = "/images/placeholder.png";

export interface TrayProduct {
  id: number;
  name: string;
  price: number;
  imageUrl?: string | null;
}

interface Props {
  products: TrayProduct[];
  maxItems?: number;
  onRemove: (id: number) => void;
  onClear: () => void;
}

export function ProductCompareTray({ products, maxItems = 4, onRemove, onClear }: Props) {
  return (
    <AnimatePresence>
      {products.length >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          className="fixed bottom-20 md:bottom-6 inset-x-0 mx-auto z-40 w-full max-w-xl px-4"
        >
          <div className="border border-white/10 bg-[#0a0a0a]/98 backdrop-blur-2xl p-3 flex items-center gap-3"
            style={{ clipPath: clip(12), boxShadow: "0 20px 60px rgba(0,0,0,0.95)" }}>
            <GitCompare className="h-4 w-4 text-primary/50 shrink-0" />
            <div className="flex-1 flex items-center gap-2 overflow-x-auto">
              {products.map(p => (
                <div key={p.id} className="flex items-center gap-1.5 px-2 py-1 border border-white/6 bg-white/2 shrink-0"
                  style={{ clipPath: clip(5) }}>
                  <div className="w-6 h-6 bg-black/50 overflow-hidden shrink-0" style={{ clipPath: clip(3) }}>
                    <img src={p.imageUrl || FALLBACK} alt={p.name}
                      onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                      className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[7px] font-mono text-white/35 max-w-[60px] truncate">{p.name}</span>
                  <button onClick={() => onRemove(p.id)} className="text-white/10 hover:text-white/30 transition-colors">
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
              {Array.from({ length: maxItems - products.length }).map((_, i) => (
                <div key={`slot-${i}`} className="flex items-center justify-center w-16 h-8 border border-dashed border-white/6 shrink-0"
                  style={{ clipPath: clip(4) }}>
                  <Plus className="h-3 w-3 text-white/8" />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button onClick={onClear}
                className="text-[7px] font-mono text-white/15 hover:text-white/35 px-2 py-1 border border-white/5 transition-all"
                style={{ clipPath: clip(4) }}>
                Temizle
              </button>
              <Link href={`${BASE}/compare?ids=${products.map(p => p.id).join(",")}`}>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/70 hover:bg-primary text-black text-[8px] font-mono font-black uppercase tracking-wider transition-colors cursor-pointer"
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
