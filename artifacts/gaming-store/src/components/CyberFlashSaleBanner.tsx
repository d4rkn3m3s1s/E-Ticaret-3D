import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface CyberFlashSaleBannerProps {
  endsAt?: Date;
  discount?: number;
  href?: string;
  label?: string;
}

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function pad(n: number) { return String(Math.max(0, n)).padStart(2, "0"); }

export function CyberFlashSaleBanner({
  endsAt = new Date(Date.now() + 4 * 3600 * 1000),
  discount = 30,
  href = "/flash-sales",
  label = "FLASH SATIŞ — Seçili ürünlerde",
}: CyberFlashSaleBannerProps) {
  const [time, setTime] = useState({ h: 0, m: 0, s: 0 });
  const [ended, setEnded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = endsAt.getTime() - Date.now();
      if (diff <= 0) { setEnded(true); return; }
      setTime({ h: Math.floor(diff / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (ended || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scaleY: 0 }}
        animate={{ opacity: 1, scaleY: 1 }}
        exit={{ opacity: 0, scaleY: 0 }}
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, rgba(255,107,0,0.15) 0%, rgba(255,107,0,0.05) 50%, rgba(0,0,0,0) 100%)", borderBottom: "1px solid rgba(255,107,0,0.25)" }}>

        {/* Animated scanline */}
        <motion.div className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.03, 0.08, 0.03] }}
          transition={{ duration: 2, repeat: Infinity }}>
          <div className="h-full w-full" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,107,0,0.05) 2px, rgba(255,107,0,0.05) 4px)" }} />
        </motion.div>

        <div className="container mx-auto px-4 py-2.5 flex items-center gap-4 justify-center flex-wrap">
          {/* Label */}
          <div className="flex items-center gap-2">
            <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}>
              <Zap className="h-4 w-4 text-[#ff6b00]" />
            </motion.div>
            <span className="text-[9px] font-black uppercase tracking-wide text-[#ff6b00]"
              style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{label}</span>
            <span className="text-xl font-black text-[#ff6b00]" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>%{discount} İNDİRİM</span>
          </div>

          {/* Timer */}
          <div className="flex items-center gap-1.5">
            <Clock className="h-3 w-3 text-white/20" />
            <span className="text-[8px] font-mono text-white/25">Bitiş:</span>
            {[time.h, time.m, time.s].map((v, i) => (
              <div key={i} className="flex items-center gap-0.5">
                <motion.div key={v} initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  className="font-black font-mono text-[9px] border border-[#ff6b00]/30 bg-[#ff6b00]/10 px-1.5 py-0.5 text-[#ff6b00]"
                  style={{ clipPath: clip(3), fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {pad(v)}
                </motion.div>
                {i < 2 && <span className="text-[#ff6b00]/40 font-bold text-[9px]">:</span>}
              </div>
            ))}
          </div>

          {/* CTA */}
          <Link href={href}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              className="flex items-center gap-1.5 px-4 py-1.5 text-[9px] font-black uppercase text-black"
              style={{ clipPath: clip(5), background: "#ff6b00", fontFamily: "'Barlow Condensed',sans-serif" }}>
              Fırsatları Gör <ArrowRight className="h-3 w-3" />
            </motion.button>
          </Link>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
