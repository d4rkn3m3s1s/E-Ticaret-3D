import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, Tag, ChevronRight, Flame } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface FlashSale {
  id: number;
  productId: number;
  productName: string;
  salePrice: number;
  originalPrice: number;
  imageUrl?: string;
  endTime: string;
  discountPercent: number;
}

function Countdown({ endsAt }: { endsAt: string }) {
  const [secs, setSecs] = useState(() => Math.max(0, Math.floor((new Date(endsAt).getTime() - Date.now()) / 1000)));
  useEffect(() => {
    const id = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  const h = Math.floor(secs / 3600).toString().padStart(2, "0");
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  if (secs === 0) return <span className="text-[9px] font-mono text-white/30">Sona erdi</span>;
  return (
    <div className="flex items-center gap-1 font-mono text-[11px] font-black text-secondary">
      <Clock className="h-3 w-3" />
      <span>{h}:{m}:{s}</span>
    </div>
  );
}

const FALLBACK: FlashSale[] = [
  { id: 1, productId: 1, productName: "NVIDIA RTX 4090 24GB", salePrice: 49999, originalPrice: 59999, endTime: new Date(Date.now() + 3 * 3600000).toISOString(), discountPercent: 17 },
  { id: 2, productId: 2, productName: "AMD Ryzen 9 7950X3D", salePrice: 19999, originalPrice: 24999, endTime: new Date(Date.now() + 5 * 3600000).toISOString(), discountPercent: 20 },
  { id: 3, productId: 3, productName: "ASUS ROG Swift OLED 240Hz", salePrice: 12999, originalPrice: 16499, endTime: new Date(Date.now() + 1.5 * 3600000).toISOString(), discountPercent: 21 },
];

export function FlashSalesBanner() {
  const [sales, setSales] = useState<FlashSale[]>([]);
  const [visible, setVisible] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    fetch(`${BASE}/api/flash-sales`)
      .then(r => r.ok ? r.json() : null)
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) setSales(d.slice(0, 4));
        else setSales(FALLBACK);
      })
      .catch(() => setSales(FALLBACK));
  }, []);

  useEffect(() => {
    if (sales.length <= 1) return;
    const id = setInterval(() => setActiveIdx(i => (i + 1) % sales.length), 5000);
    return () => clearInterval(id);
  }, [sales.length]);

  if (!visible || sales.length === 0) return null;

  const current = sales[activeIdx];

  return (
    <div className="container mx-auto px-4 py-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden border border-secondary/25"
        style={{
          clipPath: clip(14),
          background: "linear-gradient(135deg, rgba(255,34,0,0.06) 0%, #0a0808 40%, rgba(255,34,0,0.03) 100%)",
        }}
      >
        {/* Animated scanline */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,34,0,0.03) 1px, transparent 1px)",
            backgroundSize: "100% 20px",
          }} />

        {/* Top accent */}
        <div className="h-[2px]" style={{ background: "linear-gradient(90deg, transparent, rgba(255,34,0,0.6), transparent)" }} />

        <div className="flex items-center gap-4 p-3 md:p-4">
          {/* Label */}
          <div className="shrink-0 flex items-center gap-2">
            <div className="relative">
              <Flame className="h-5 w-5 text-secondary" style={{ filter: "drop-shadow(0 0 8px rgba(255,34,0,0.8))" }} />
              <div className="absolute inset-0 animate-ping opacity-30">
                <Flame className="h-5 w-5 text-secondary" />
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="text-[7px] font-mono text-secondary/60 uppercase tracking-[0.3em]">/// SINIRSIZ</div>
              <div className="text-sm font-black text-secondary uppercase tracking-widest" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>FLASH İNDİRİM</div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-10 w-px bg-secondary/15 shrink-0 hidden sm:block" />

          {/* Rotating deal */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.22 }}
                className="flex items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <Tag className="h-3 w-3 text-secondary/60 shrink-0" />
                    <span className="text-[10px] font-mono text-white/50 truncate">{current.productName}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono font-black text-lg text-secondary" style={{ textShadow: "0 0 16px rgba(255,34,0,0.5)" }}>
                      {current.salePrice.toLocaleString("tr-TR")} ₺
                    </span>
                    <span className="text-xs font-mono text-white/25 line-through">{current.originalPrice.toLocaleString("tr-TR")} ₺</span>
                    <span className="px-1.5 py-0.5 text-[9px] font-black bg-secondary text-white"
                      style={{ clipPath: clip(3) }}>
                      %{current.discountPercent} OFF
                    </span>
                    <Countdown endsAt={current.endTime} />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dot indicators */}
          {sales.length > 1 && (
            <div className="flex items-center gap-1 shrink-0">
              {sales.map((_, i) => (
                <button key={i} onClick={() => setActiveIdx(i)}
                  className="transition-all duration-300"
                  style={{
                    width: i === activeIdx ? 14 : 5,
                    height: 4,
                    borderRadius: 2,
                    background: i === activeIdx ? "rgba(255,34,0,0.8)" : "rgba(255,34,0,0.2)",
                  }} />
              ))}
            </div>
          )}

          {/* CTA */}
          <Link href={`${BASE}/flash-sales`}>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="shrink-0 flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white"
              style={{
                clipPath: clip(6),
                background: "linear-gradient(90deg, hsl(5 100% 38%), hsl(5 100% 52%))",
                boxShadow: "0 0 16px rgba(255,34,0,0.3)",
              }}
            >
              <Zap className="h-3 w-3" />
              <span className="hidden sm:inline">Tüm Fırsatlar</span>
              <ChevronRight className="h-3 w-3" />
            </motion.button>
          </Link>
        </div>

        {/* Progress bar */}
        {sales.length > 1 && (
          <motion.div
            key={activeIdx}
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 5, ease: "linear" }}
            className="h-[1px]"
            style={{ background: "rgba(255,34,0,0.3)" }}
          />
        )}
      </motion.div>
    </div>
  );
}
