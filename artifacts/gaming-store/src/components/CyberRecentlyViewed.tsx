import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, X, ShoppingCart, Eye, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface ViewedProduct {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  emoji: string;
  color: string;
  category: string;
  viewedAt: string;
}

const VIEWED: ViewedProduct[] = [
  { id: "1", name: "RTX 4090 ASUS ROG STRIX 24GB", price: 59999, oldPrice: 69999, emoji: "🎮", color: "#00ff41", category: "Ekran Kartı", viewedAt: "2 dk önce" },
  { id: "2", name: "Ryzen 9 7950X3D İşlemci", price: 28999, emoji: "⚡", color: "#00d4ff", category: "İşlemci", viewedAt: "15 dk önce" },
  { id: "3", name: "ASUS ROG Swift OLED 27\"", price: 24999, oldPrice: 27999, emoji: "🖥️", color: "#ec4899", category: "Monitör", viewedAt: "1 sa önce" },
  { id: "4", name: "Corsair Vengeance DDR5-6400 64GB", price: 8999, emoji: "🧩", color: "#a78bfa", category: "RAM", viewedAt: "2 sa önce" },
  { id: "5", name: "Samsung 990 Pro 2TB NVMe", price: 4999, oldPrice: 5999, emoji: "💾", color: "#f59e0b", category: "SSD", viewedAt: "3 sa önce" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberRecentlyViewed() {
  const [items, setItems] = useState(VIEWED);
  const [hovered, setHovered] = useState<string | null>(null);

  const remove = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Son Gezilen Ürünler</span>
        </div>
        <span className="text-[7px] font-mono text-white/15">{items.length} ürün</span>
      </div>

      <div className="divide-y divide-white/4">
        <AnimatePresence>
          {items.map((item, i) => {
            const discount = item.oldPrice ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100) : 0;
            return (
              <motion.div key={item.id}
                initial={{ opacity: 0, x: -8, height: "auto" }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8, height: 0 }}
                transition={{ delay: i * 0.04 }}
                onHoverStart={() => setHovered(item.id)}
                onHoverEnd={() => setHovered(null)}
                className="flex items-center gap-3 px-4 py-2.5 transition-colors"
                style={{ background: hovered === item.id ? "rgba(255,255,255,0.02)" : "transparent" }}>

                <div className="text-xl shrink-0">{item.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[8px] font-bold text-white/60 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[6px] font-mono text-white/20">{item.category}</span>
                    <span className="text-[6px] font-mono text-white/15">• {item.viewedAt}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[9px] font-black font-mono" style={{ color: item.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {item.price.toLocaleString("tr-TR")}₺
                    </span>
                    {item.oldPrice && (
                      <>
                        <span className="text-[7px] font-mono text-white/20 line-through">{item.oldPrice.toLocaleString("tr-TR")}₺</span>
                        <span className="text-[6px] font-black border border-primary/30 bg-primary/6 text-primary px-1 py-px"
                          style={{ clipPath: clip(2) }}>-%{discount}</span>
                      </>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {hovered === item.id && (
                    <motion.div initial={{ opacity: 0, x: 4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                      className="flex items-center gap-1 shrink-0">
                      <Link href={`/products/${item.id}`}>
                        <button className="p-1.5 border border-white/8 bg-white/2 hover:border-primary/30 hover:bg-primary/6 transition-all"
                          style={{ clipPath: clip(4) }}>
                          <Eye className="h-3 w-3 text-white/25" />
                        </button>
                      </Link>
                      <button className="p-1.5 border border-white/8 bg-white/2 hover:border-primary/30 hover:bg-primary/6 transition-all"
                        style={{ clipPath: clip(4) }}>
                        <ShoppingCart className="h-3 w-3 text-white/25" />
                      </button>
                      <button onClick={() => remove(item.id)}
                        className="p-1.5 border border-white/6 bg-white/1 hover:border-red-400/30 hover:bg-red-400/6 transition-all"
                        style={{ clipPath: clip(4) }}>
                        <X className="h-3 w-3 text-white/20" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {items.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-10">
            <Clock className="h-8 w-8 text-white/8" />
            <span className="text-[8px] font-mono text-white/20">Henüz gezilen ürün yok</span>
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="px-4 py-2 border-t border-white/5 bg-black/20">
          <Link href="/products">
            <button className="flex items-center gap-1 text-[7px] font-mono text-primary/40 hover:text-primary transition-colors">
              Tüm ürünlere bak <ArrowRight className="h-3 w-3" />
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}
