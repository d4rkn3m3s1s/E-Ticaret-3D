import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Timer, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function pad(n: number) { return String(n).padStart(2, "0"); }

function getSecondsUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(23, 59, 59, 999);
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

const DEALS = [
  { name: "RTX 4080 Super", original: 29999, sale: 22999, stock: 7, sold: 43 },
  { name: "Ryzen 9 9900X", original: 12499, sale: 9799, stock: 3, sold: 61 },
  { name: "Samsung 990 Pro 2TB", original: 3999, sale: 2899, stock: 12, sold: 88 },
  { name: "ASUS ROG Swift 27\"", original: 18999, sale: 13999, stock: 5, sold: 35 },
];

export function FlashSaleCountdown() {
  const [secs, setSecs] = useState(getSecondsUntilMidnight());

  useEffect(() => {
    const t = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;

  return (
    <section className="py-10 border-y border-white/5 bg-[#070707]">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 border border-secondary/30 bg-secondary/8"
              style={{ clipPath: clip(6) }}>
              <Zap className="h-3.5 w-3.5 text-secondary" />
              <span className="font-mono font-black text-xs text-secondary uppercase tracking-widest">FLASH SATIŞ</span>
            </div>
            {/* Timer */}
            <div className="flex items-center gap-1.5">
              <Timer className="h-3 w-3 text-white/20" />
              {[pad(h), pad(m), pad(s)].map((val, i) => (
                <div key={i} className="flex items-center gap-1">
                  <AnimatePresence mode="popLayout">
                    <motion.div key={val}
                      initial={{ y: -10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 10, opacity: 0 }}
                      className="w-9 h-9 flex items-center justify-center border border-white/10 bg-black/80 font-mono font-black text-sm text-white"
                      style={{ clipPath: clip(5) }}>
                      {val}
                    </motion.div>
                  </AnimatePresence>
                  {i < 2 && <span className="text-white/20 font-mono font-black">:</span>}
                </div>
              ))}
            </div>
          </div>
          <Link href="/flash-sales">
            <span className="flex items-center gap-1 text-[9px] font-mono text-white/20 hover:text-primary transition-colors uppercase tracking-wider">
              Tüm Flash Satışlar <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>

        {/* Deals grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {DEALS.map((deal, i) => {
            const pct = Math.round((1 - deal.sale / deal.original) * 100);
            const soldPct = Math.min(100, (deal.sold / (deal.sold + deal.stock)) * 100);
            return (
              <motion.div key={deal.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="border border-white/6 hover:border-secondary/20 bg-[#080808] p-4 group transition-all cursor-pointer"
                style={{ clipPath: clip(10) }}>
                {/* Discount badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[7px] font-mono font-black px-2 py-1 bg-secondary/15 text-secondary"
                    style={{ clipPath: clip(3) }}>-{pct}%</span>
                  <span className="text-[7px] font-mono text-white/15">{deal.stock} adet kaldı</span>
                </div>

                <div className="font-bold text-sm text-white/60 group-hover:text-white/80 transition-colors leading-snug mb-2"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {deal.name}
                </div>

                <div className="flex items-end gap-2 mb-3">
                  <span className="font-mono font-black text-xl text-secondary">₺{deal.sale.toLocaleString()}</span>
                  <span className="text-[9px] font-mono text-white/20 line-through mb-0.5">₺{deal.original.toLocaleString()}</span>
                </div>

                {/* Sold progress */}
                <div>
                  <div className="flex items-center justify-between text-[6px] font-mono text-white/15 mb-1">
                    <span>Satıldı</span>
                    <span>%{Math.round(soldPct)}</span>
                  </div>
                  <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(1) }}>
                    <motion.div className="h-full bg-secondary"
                      style={{ width: `${soldPct}%`, boxShadow: "0 0 6px rgba(255,60,0,0.4)" }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${soldPct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
