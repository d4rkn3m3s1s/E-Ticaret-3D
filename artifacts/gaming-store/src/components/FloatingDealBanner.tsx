import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Clock, ChevronRight } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const DEALS = [
  { label: "RTX 4090", sub: "24GB — Flash Fiyat", discount: "%12", href: "/products?category=gpu", color: "#00aaff" },
  { label: "Ryzen 9 7950X3D", sub: "İşlemci — Son 3 adet!", discount: "%8", href: "/products?category=cpu", color: "#ef4444" },
  { label: "DDR5 64GB Kit", sub: "Corsair — Hızlı Teslimat", discount: "%15", href: "/products?category=ram", color: "#a78bfa" },
];

function useCountdown(minutes: number) {
  const [secs, setSecs] = useState(minutes * 60);
  useEffect(() => {
    const id = setInterval(() => setSecs(s => (s <= 1 ? minutes * 60 : s - 1)), 1000);
    return () => clearInterval(id);
  }, [minutes]);
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function FloatingDealBanner() {
  const [open, setOpen] = useState(false);
  const [dealIdx, setDealIdx] = useState(0);
  const countdown = useCountdown(15);
  const deal = DEALS[dealIdx];

  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 8000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setDealIdx(i => (i + 1) % DEALS.length), 6000);
    return () => clearInterval(t);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: 120, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="fixed bottom-40 right-4 z-40 w-64 border bg-[#080808]/95 backdrop-blur-sm shadow-2xl overflow-hidden"
          style={{ clipPath: clip(12), borderColor: `${deal.color}40`, boxShadow: `0 0 30px ${deal.color}15` }}
        >
          {/* Top accent */}
          <div className="h-[2px]" style={{ background: `linear-gradient(90deg,${deal.color},transparent)` }} />

          {/* Header */}
          <div className="flex items-center gap-2 px-3 pt-2.5 pb-1.5 border-b border-white/5">
            <div className="flex items-center gap-1.5 flex-1">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-[8px] font-mono font-black uppercase tracking-widest text-amber-400">ANLIL FIRSATI</span>
            </div>
            <div className="flex items-center gap-1 text-[9px] font-mono font-black" style={{ color: deal.color }}>
              <Clock className="h-2.5 w-2.5" />
              {countdown}
            </div>
            <button onClick={() => setOpen(false)} className="text-white/15 hover:text-white/40 transition-colors ml-1">
              <X className="h-3 w-3" />
            </button>
          </div>

          {/* Deal content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={dealIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="p-3"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-black text-sm text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{deal.label}</div>
                  <div className="text-[9px] font-mono text-white/35">{deal.sub}</div>
                </div>
                <div className="font-mono font-black text-base px-2 py-1 border"
                  style={{ clipPath: clip(4), borderColor: `${deal.color}50`, background: `${deal.color}15`, color: deal.color }}>
                  {deal.discount}
                </div>
              </div>
              <Link href={deal.href}>
                <button
                  className="w-full flex items-center justify-between px-3 py-2 text-[9px] font-black uppercase tracking-widest transition-all"
                  style={{ clipPath: clip(5), background: `${deal.color}12`, border: `1px solid ${deal.color}35`, color: deal.color }}
                >
                  Fırsatı Gör
                  <ChevronRight className="h-3 w-3" />
                </button>
              </Link>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="flex gap-1 justify-center pb-2.5">
            {DEALS.map((_, i) => (
              <button key={i} onClick={() => setDealIdx(i)}
                className="w-1.5 h-1.5 rounded-full transition-all"
                style={{ background: i === dealIdx ? deal.color : "rgba(255,255,255,0.15)" }} />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
