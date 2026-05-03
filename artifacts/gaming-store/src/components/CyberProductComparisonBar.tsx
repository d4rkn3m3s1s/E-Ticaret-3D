import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitCompare, X, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface CompareProduct {
  id: number;
  name: string;
  price: number;
  emoji: string;
}

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberProductComparisonBar() {
  const [products, setProducts] = useState<CompareProduct[]>([
    { id: 1, name: "RTX 4090 ASUS ROG STRIX", price: 59999, emoji: "🎮" },
    { id: 2, name: "RX 7900 XTX Sapphire", price: 42999, emoji: "🔴" },
  ]);

  const remove = (id: number) => setProducts(p => p.filter(x => x.id !== id));

  if (products.length < 2) return null;

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-xl px-4">
      <div className="border border-primary/25 bg-[#080808]/95 backdrop-blur-md overflow-hidden shadow-2xl"
        style={{ clipPath: clip(10) }}>
        <div className="h-0.5 bg-gradient-to-r from-primary/60 to-transparent" />
        <div className="flex items-center gap-2 px-3 py-2.5">
          <GitCompare className="h-3.5 w-3.5 text-primary shrink-0" />
          <div className="flex flex-1 gap-2 overflow-x-auto scrollbar-none">
            {products.map(p => (
              <div key={p.id} className="flex items-center gap-1.5 border border-white/8 bg-white/3 px-2.5 py-1 shrink-0"
                style={{ clipPath: clip(4) }}>
                <span className="text-sm">{p.emoji}</span>
                <div className="min-w-0">
                  <div className="text-[7px] font-bold text-white/60 truncate max-w-[80px]"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name.split(" ").slice(0, 2).join(" ")}</div>
                  <div className="text-[6px] font-mono text-primary">{p.price.toLocaleString("tr-TR")}₺</div>
                </div>
                <button onClick={() => remove(p.id)} className="text-white/15 hover:text-white/50 transition-colors ml-0.5 shrink-0">
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}
          </div>
          <Link href="/stats">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="flex items-center gap-1.5 px-3.5 py-2 text-[8px] font-black uppercase tracking-wide text-black shrink-0"
              style={{ clipPath: clip(5), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
              Karşılaştır <ArrowRight className="h-3 w-3" />
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
