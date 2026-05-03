import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Zap, Radio } from "lucide-react";

const TICKER_ITEMS = [
  "🔥 RTX 5090 stok güncellendi — 847 adet mevcut",
  "⚡ Flash indirim: Razer DeathAdder V3 %40 indirimde — 2 saat kaldı!",
  "🏆 VALORANT Turnuvası kayıtları başladı — Katıl ve ödül kazan!",
  "📦 Kargo: Türkiye geneli 24 saat teslimat garantisi",
  "💳 0 faizli taksit seçenekleri — 12 aya kadar",
  "🎮 GTA VI PC çıkış tarihi açıklandı: 15 Mayıs 2026",
  "🌟 Yeni üyeler için %10 hoş geldin indirimi — KOD: TEKDEN10",
  "📊 Bu hafta en çok satılan: Samsung 990 Pro 2TB NVMe SSD",
  "🚀 Yeni ürün: ASUS ROG Swift OLED 240Hz 4K monitör stokta!",
];

interface CyberNewsTickerBarProps {
  speed?: number;
  color?: string;
}

export function CyberNewsTickerBar({ speed = 50, color = "#00ff41" }: CyberNewsTickerBarProps) {
  const content = [...TICKER_ITEMS, ...TICKER_ITEMS].join("    ///    ");
  const [paused, setPaused] = useState(false);
  const [label, setLabel] = useState("GELİŞMELER");

  useEffect(() => {
    const labels = ["GELİŞMELER", "HABERLER", "KAMPANYALAR", "DUYURULAR"];
    let i = 0;
    const id = setInterval(() => { i = (i + 1) % labels.length; setLabel(labels[i]); }, 3000);
    return () => clearInterval(id);
  }, []);

  const duration = content.length / speed;

  return (
    <div className="border-y border-white/5 bg-[#030303] overflow-hidden flex items-stretch h-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}>

      {/* Label */}
      <div className="flex items-center gap-1.5 px-3 border-r border-white/8 bg-[#050505] shrink-0">
        <motion.div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }}
          animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
        <Radio className="h-2.5 w-2.5 shrink-0" style={{ color }} />
        <motion.span key={label} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }}
          className="text-[7px] font-black uppercase tracking-widest shrink-0" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
          {label}
        </motion.span>
      </div>

      {/* Scrolling content */}
      <div className="flex-1 overflow-hidden relative">
        {/* Fade masks */}
        <div className="absolute left-0 top-0 bottom-0 w-8 z-10 pointer-events-none" style={{ background: "linear-gradient(90deg,#030303,transparent)" }} />
        <div className="absolute right-0 top-0 bottom-0 w-8 z-10 pointer-events-none" style={{ background: "linear-gradient(-90deg,#030303,transparent)" }} />

        <motion.div className="flex items-center h-full whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration, ease: "linear", repeat: Infinity }}
          style={{ animationPlayState: paused ? "paused" : "running" }}>
          <span className="text-[8px] font-mono text-white/35"
            style={paused ? { animationPlayState: "paused" } : {}}>
            {content}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{content}
          </span>
        </motion.div>
      </div>

      {/* Pause indicator */}
      {paused && (
        <div className="flex items-center px-2 border-l border-white/5 shrink-0">
          <span className="text-[6px] font-mono text-white/20 uppercase">∥ Duraklatıldı</span>
        </div>
      )}
    </div>
  );
}
