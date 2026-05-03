import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Gift, Zap, Sparkles } from "lucide-react";
import { Link } from "wouter";

interface CyberSeasonalBannerProps {
  season?: "summer" | "winter" | "flash" | "back-to-school";
}

const SEASONS = {
  summer: {
    title: "☀️ YAZ FIRSATLARI BAŞLADI",
    sub: "Tüm gaming ekipmanlarında %30'a varan indirim!",
    cta: "Fırsatları Keşfet",
    href: "/flash-sales",
    color: "#ff6b00",
    bg: "linear-gradient(135deg, rgba(255,107,0,0.12) 0%, rgba(255,107,0,0.04) 100%)",
    emoji: "🌅",
  },
  winter: {
    title: "❄️ KIŞ İNDİRİMLERİ DEVAM EDİYOR",
    sub: "Sezonun en büyük indirimleri Tekden'de!",
    cta: "Alışverişe Başla",
    href: "/flash-sales",
    color: "#00d4ff",
    bg: "linear-gradient(135deg, rgba(0,212,255,0.10) 0%, rgba(0,212,255,0.03) 100%)",
    emoji: "🌨️",
  },
  flash: {
    title: "⚡ FLASH SATIŞ — 4 SAAT KALDI",
    sub: "Stoklar tükenene kadar — geciktirme!",
    cta: "Flash Fırsatlar",
    href: "/flash-sales",
    color: "#00ff41",
    bg: "linear-gradient(135deg, rgba(0,255,65,0.10) 0%, rgba(0,255,65,0.03) 100%)",
    emoji: "🔥",
  },
  "back-to-school": {
    title: "🎒 YENİ DÖNEM YENİ SETUP",
    sub: "Öğrenci indirimleri ve gaming çözümleri",
    cta: "Keşfet",
    href: "/products",
    color: "#a78bfa",
    bg: "linear-gradient(135deg, rgba(167,139,250,0.10) 0%, rgba(167,139,250,0.03) 100%)",
    emoji: "📚",
  },
};

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberSeasonalBanner({ season = "summer" }: CyberSeasonalBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const cfg = SEASONS[season];

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
          <div className="border overflow-hidden" style={{ clipPath: clip(10), borderColor: `${cfg.color}20`, background: cfg.bg }}>
            <div className="h-px" style={{ background: `linear-gradient(90deg, ${cfg.color}60, transparent)` }} />
            <div className="flex items-center gap-4 px-5 py-3">
              <div className="text-2xl shrink-0 hidden sm:block">{cfg.emoji}</div>
              <motion.div className="shrink-0" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
                <Sparkles className="h-4 w-4" style={{ color: cfg.color }} />
              </motion.div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black uppercase tracking-wide" style={{ color: cfg.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {cfg.title}
                </div>
                <div className="text-[8px] font-mono text-white/35">{cfg.sub}</div>
              </div>
              <Link href={cfg.href}>
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-1.5 shrink-0 px-4 py-1.5 text-[9px] font-black uppercase tracking-wide text-black"
                  style={{ clipPath: clip(5), background: cfg.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  <Zap className="h-3 w-3" /> {cfg.cta}
                </motion.button>
              </Link>
              <button onClick={() => setDismissed(true)} className="p-1 text-white/15 hover:text-white/50 transition-colors shrink-0">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
