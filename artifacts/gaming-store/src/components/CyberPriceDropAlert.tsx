import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellOff, TrendingDown, Check, X } from "lucide-react";

interface TrackedProduct {
  id: number;
  name: string;
  currentPrice: number;
  targetPrice: number;
  emoji: string;
  priceHistory: { date: string; price: number }[];
  dropped: boolean;
}

const TRACKED: TrackedProduct[] = [
  {
    id: 1, name: "RTX 4090 ASUS ROG", currentPrice: 59999, targetPrice: 55000, emoji: "🎮",
    priceHistory: [{ date: "1 Nis", price: 69999 }, { date: "15 Nis", price: 64999 }, { date: "1 May", price: 59999 }],
    dropped: false,
  },
  {
    id: 2, name: "LG OLED 27GR95QE", currentPrice: 18999, targetPrice: 19500, emoji: "🖥️",
    priceHistory: [{ date: "1 Nis", price: 24999 }, { date: "15 Nis", price: 21999 }, { date: "1 May", price: 18999 }],
    dropped: true,
  },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberPriceDropAlert() {
  const [alerts, setAlerts] = useState<Set<number>>(new Set([1, 2]));
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());

  const toggle = (id: number) => {
    setAlerts(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const drops = TRACKED.filter(p => p.dropped && !dismissed.has(p.id));

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Bell className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Fiyat Düşüş Alarmı</span>
        {drops.length > 0 && (
          <span className="ml-auto text-[6px] font-black border border-primary/40 bg-primary/10 text-primary px-1.5 py-0.5 animate-pulse">
            {drops.length} DÜŞÜŞ
          </span>
        )}
      </div>

      {/* Drop notifications */}
      <AnimatePresence>
        {drops.map(p => (
          <motion.div key={p.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
            className="mx-3 mt-3 border border-primary/30 bg-primary/6 p-3" style={{ clipPath: clip(6) }}>
            <div className="flex items-start gap-2">
              <TrendingDown className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="text-[9px] font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {p.emoji} {p.name}
                </div>
                <div className="text-[7px] font-mono text-white/30 mt-0.5">
                  Hedef fiyatınıza ulaşıldı! Mevcut: <span className="text-primary font-black">{p.currentPrice.toLocaleString("tr-TR")}₺</span>
                  {" "}(Hedef: {p.targetPrice.toLocaleString("tr-TR")}₺)
                </div>
              </div>
              <button onClick={() => setDismissed(prev => new Set([...prev, p.id]))} className="text-white/15 hover:text-white/50 transition-colors shrink-0">
                <X className="h-3 w-3" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="p-4 space-y-3">
        {TRACKED.map((product, i) => {
          const hasAlert = alerts.has(product.id);
          const savingsNeeded = product.targetPrice - product.currentPrice;
          const pctDiff = Math.round(((product.currentPrice - product.targetPrice) / product.currentPrice) * 100);
          const reached = product.currentPrice <= product.targetPrice;

          return (
            <motion.div key={product.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="border border-white/6 bg-white/1 p-3"
              style={{ clipPath: clip(8) }}>

              <div className="flex items-start gap-2 mb-2">
                <div className="text-xl shrink-0">{product.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[8px] font-bold text-white/65 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] font-black font-mono text-primary">{product.currentPrice.toLocaleString("tr-TR")}₺</span>
                    <span className="text-[6px] font-mono text-white/20">Hedef: {product.targetPrice.toLocaleString("tr-TR")}₺</span>
                  </div>
                </div>
                <button onClick={() => toggle(product.id)}
                  className="p-1.5 border transition-all shrink-0"
                  style={{ clipPath: clip(4), borderColor: hasAlert ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)", background: hasAlert ? "rgba(0,255,65,0.08)" : "transparent" }}>
                  {hasAlert ? <Bell className="h-3 w-3 text-primary" /> : <BellOff className="h-3 w-3 text-white/20" />}
                </button>
              </div>

              {/* Mini price history */}
              <div className="flex items-end gap-1 h-6 mb-2">
                {product.priceHistory.map((h, hi) => {
                  const pct = (h.price - 15000) / (80000 - 15000);
                  const height = Math.max(20, Math.round(pct * 100));
                  const isLast = hi === product.priceHistory.length - 1;
                  return (
                    <div key={hi} className="flex-1 flex flex-col items-center gap-0.5">
                      <div className="w-full rounded-sm" style={{ height: `${height}%`, background: isLast ? "#00ff41" : "rgba(255,255,255,0.12)" }} />
                    </div>
                  );
                })}
              </div>

              {reached ? (
                <div className="flex items-center gap-1 text-[7px] font-mono text-primary">
                  <Check className="h-2.5 w-2.5" /> Hedef fiyata ulaşıldı!
                </div>
              ) : (
                <div className="text-[7px] font-mono text-white/20">
                  Hedefe {Math.abs(savingsNeeded).toLocaleString("tr-TR")}₺ ({Math.abs(pctDiff)}%) kaldı
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
