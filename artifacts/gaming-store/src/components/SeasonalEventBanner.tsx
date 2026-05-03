import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles, X, ChevronRight } from "lucide-react";
import { Link } from "wouter";

interface SeasonalEventBannerProps {
  dismissible?: boolean;
}

const EVENTS = [
  {
    id: "summer26",
    title: "YAZI GAMING FESTİVALİ",
    subtitle: "Tüm gaming aksesuvarlarda %40'a kadar indirim",
    ctaLabel: "Kampanyayı Gör",
    ctaHref: "/deals",
    colors: { from: "#ff6b00", to: "#ff00aa", glow: "#ff6b0040" },
    badge: "YAZ 2026",
    emoji: "🔥",
  },
  {
    id: "rtx5080",
    title: "RTX 5080 GELDİ",
    subtitle: "En yeni NVIDIA ekran kartları stoğa girdi — sınırlı stok",
    ctaLabel: "Stoku Gör",
    ctaHref: "/products?q=RTX+5080",
    colors: { from: "#00d4ff", to: "#00ff41", glow: "#00d4ff40" },
    badge: "YENİ ÜRÜN",
    emoji: "⚡",
  },
];

export function SeasonalEventBanner({ dismissible = true }: SeasonalEventBannerProps) {
  const [idx, setIdx] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setIdx(p => (p + 1) % EVENTS.length), 5000);
    return () => clearInterval(id);
  }, []);

  if (dismissed) return null;

  const ev = EVENTS[idx];

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden border-b border-white/5"
      style={{ background: `linear-gradient(90deg,${ev.colors.from}18,${ev.colors.to}18,${ev.colors.from}18)`, boxShadow: `inset 0 -1px 0 ${ev.colors.glow}` }}>

      {/* Animated scan line */}
      <motion.div className="absolute inset-y-0 w-32 pointer-events-none"
        style={{ background: `linear-gradient(90deg,transparent,${ev.colors.from}15,transparent)` }}
        animate={{ x: ["-10%", "110%"] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }} />

      <div className="flex items-center justify-between px-4 py-2 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3 w-3" style={{ color: ev.colors.from }} />
            <span className="text-[8px] font-black font-mono px-1.5 py-0.5 uppercase tracking-widest"
              style={{ background: `${ev.colors.from}20`, color: ev.colors.from, border: `1px solid ${ev.colors.from}40` }}>
              {ev.badge}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
              {ev.emoji} {ev.title}
            </span>
            <span className="text-white/20">|</span>
            <span className="text-[9px] font-mono text-white/50">{ev.subtitle}</span>
          </div>
          <div className="sm:hidden">
            <span className="text-[10px] font-black text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{ev.emoji} {ev.title}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href={ev.ctaHref}>
            <button className="flex items-center gap-1 px-2.5 py-1 text-[8px] font-black uppercase tracking-wide transition-all"
              style={{
                background: `linear-gradient(90deg,${ev.colors.from},${ev.colors.to})`,
                color: "#000",
                clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                fontFamily: "'Barlow Condensed',sans-serif",
              }}>
              {ev.ctaLabel} <ChevronRight className="h-2.5 w-2.5" />
            </button>
          </Link>
          {dismissible && (
            <button onClick={() => setDismissed(true)} className="p-0.5 text-white/20 hover:text-white/60 transition-colors">
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Progress bar for next event */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-white/5">
        <motion.div className="h-full"
          style={{ background: `linear-gradient(90deg,${ev.colors.from},${ev.colors.to})` }}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 5, ease: "linear", repeat: Infinity }}
          key={idx} />
      </div>
    </motion.div>
  );
}
