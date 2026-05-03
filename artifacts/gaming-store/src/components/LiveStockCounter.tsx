import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Zap, TrendingDown } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function fmt(n: number) { return n.toLocaleString("tr-TR"); }

const HOT_ITEMS = [
  { id: 1, name: "RTX 4090 24GB Founders", brand: "NVIDIA", price: 54999, initial: 12, color: "#00aaff", href: "/products?category=gpu" },
  { id: 2, name: "Ryzen 9 7950X3D", brand: "AMD", price: 23999, initial: 8, color: "#ef4444", href: "/products?category=cpu" },
  { id: 3, name: "ROG Swift 360Hz OLED", brand: "ASUS", price: 18999, initial: 5, color: "#f59e0b", href: "/products?category=monitor" },
  { id: 4, name: "Corsair DDR5 64GB 6000", brand: "Corsair", price: 7499, initial: 15, color: "#a78bfa", href: "/products?category=ram" },
  { id: 5, name: "Samsung 990 Pro 4TB", brand: "Samsung", price: 9999, initial: 7, color: "#10b981", href: "/products?category=ssd" },
];

function StockBar({ current, initial, color }: { current: number; initial: number; color: string }) {
  const pct = (current / initial) * 100;
  return (
    <div className="h-1.5 bg-white/5 overflow-hidden flex-1" style={{ clipPath: clip(3) }}>
      <motion.div
        className="h-full"
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ background: pct > 50 ? color : pct > 25 ? "#f59e0b" : "#ef4444", boxShadow: `0 0 6px ${pct > 50 ? color : "#ef4444"}60` }}
      />
    </div>
  );
}

export function LiveStockCounter() {
  const [stocks, setStocks] = useState(() => HOT_ITEMS.map(item => item.initial));
  const [lastChanged, setLastChanged] = useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(prev => {
        const idx = Math.floor(Math.random() * HOT_ITEMS.length);
        if (prev[idx] <= 1) return prev;
        const next = [...prev];
        next[idx] = Math.max(1, next[idx] - 1);
        setLastChanged(idx);
        setTimeout(() => setLastChanged(null), 1500);
        return next;
      });
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-10 border-t border-white/5 bg-[#050505]">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <div>
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.35em] mb-0.5">/// CANLI STOK TAKİBİ</div>
            <h2 className="font-mono font-black text-xl tracking-wider text-white flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                <span className="text-red-400 text-sm font-mono">CANLI</span>
              </div>
              <span>Azalan Stoklar</span>
            </h2>
          </div>
          <div className="flex-1 h-px bg-white/5 hidden md:block" />
          <div className="text-[9px] font-mono text-white/20">Gerçek zamanlı stok güncelleniyor</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {HOT_ITEMS.map((item, i) => {
            const stock = stocks[i];
            const isLow = stock <= 3;
            const isChanging = lastChanged === i;
            const pct = (stock / item.initial) * 100;

            return (
              <motion.div
                key={item.id}
                animate={isChanging ? { borderColor: ["rgba(239,68,68,0.6)", `${item.color}30`] } : {}}
                transition={{ duration: 1.2 }}
              >
                <Link href={item.href}>
                  <div className="border bg-[#0d0d0d] p-4 hover:bg-[#111] transition-all group cursor-pointer relative overflow-hidden h-full"
                    style={{ clipPath: clip(10), borderColor: isLow ? "rgba(239,68,68,0.35)" : "rgba(255,255,255,0.08)" }}>
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: `radial-gradient(ellipse at 50% 0%,${item.color}08,transparent 70%)` }} />

                    {/* Brand + low stock alert */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-[7px] font-mono text-white/20 uppercase tracking-wider">{item.brand}</div>
                      <AnimatePresence>
                        {isChanging && (
                          <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                            className="flex items-center gap-0.5 text-[7px] font-mono font-black text-red-400">
                            <TrendingDown className="h-2.5 w-2.5" /> -1
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="font-bold text-xs text-white/70 group-hover:text-white transition-colors mb-3 line-clamp-2"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {item.name}
                    </div>

                    {/* Stock display */}
                    <div className="flex items-center gap-2 mb-2">
                      <StockBar current={stock} initial={item.initial} color={item.color} />
                      <AnimatePresence mode="wait">
                        <motion.span key={stock} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                          className="font-mono font-black text-sm shrink-0"
                          style={{ color: isLow ? "#ef4444" : item.color }}>
                          {stock}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    <div className={`text-[8px] font-mono mb-3 ${isLow ? "text-red-400 animate-pulse" : "text-white/25"}`}>
                      {isLow ? "⚠ Son birkaç adet!" : `${pct.toFixed(0)}% stok kaldı`}
                    </div>

                    <div className="font-mono font-black text-sm" style={{ color: item.color }}>{fmt(item.price)}₺</div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
