import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, ChevronRight, Zap } from "lucide-react";

interface GiftOption {
  budget: string;
  title: string;
  emoji: string;
  items: string[];
  color: string;
  icon: string;
}

const GIFT_GUIDES: GiftOption[] = [
  { budget: "₺2.5K", title: "Gaming Mouse Pro", emoji: "🖱️", items: ["Logitech G Pro X Superlight 2", "Corsair M65 Elite", "Razer DeathAdder V3"], color: "#f59e0b", icon: "⚡" },
  { budget: "₺5K", title: "Mekanik Klavye", emoji: "⌨️", items: ["ASUS ROG Strix Scope", "Corsair K95 Platinum", "Logitech G915 Pro"], color: "#00d4ff", icon: "🎮" },
  { budget: "₺8K", title: "Gaming Kulaklık", emoji: "🎧", items: ["SteelSeries Arctis Pro", "Corsair Virtuoso", "HyperX Cloud Revolver"], color: "#a78bfa", icon: "🎵" },
  { budget: "₺15K", title: "RTX 4070 GPU", emoji: "🎬", items: ["ASUS ROG Strix", "MSI Gaming X", "Gigabyte Gaming OC"], color: "#00ff41", icon: "💨" },
  { budget: "₺25K", title: "Hazır Gaming PC", emoji: "🖥️", items: ["Ryzen 5 + RTX 4070", "Intel i7 + RTX 4070 Ti", "Custom Build Service"], color: "#ec4899", icon: "⭐" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberGiftGuide() {
  const [selected, setSelected] = useState(0);
  const guide = GIFT_GUIDES[selected];

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Gift className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Hediye Rehberi</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Budget selector */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {GIFT_GUIDES.map((g, i) => (
            <button key={i}
              onClick={() => setSelected(i)}
              className="shrink-0 px-3 py-2 border text-[8px] font-black uppercase transition-all"
              style={{
                clipPath: clip(4),
                borderColor: selected === i ? g.color : "rgba(255,255,255,0.1)",
                background: selected === i ? `${g.color}12` : "transparent",
                color: selected === i ? g.color : "rgba(255,255,255,0.3)",
                fontFamily: "'Barlow Condensed',sans-serif",
              }}>
              {g.budget}
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div key={selected} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">{guide.emoji}</span>
            <div>
              <div className="text-sm font-black" style={{ color: guide.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                {guide.title}
              </div>
              <div className="text-[7px] font-mono text-white/20">Bütçe: {guide.budget}</div>
            </div>
          </div>

          {/* Item list */}
          <div className="space-y-2 mb-4">
            {guide.items.map((item, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 border border-white/4 bg-white/1"
                style={{ clipPath: clip(5) }}>
                <Zap className="h-2.5 w-2.5" style={{ color: guide.color }} />
                <span className="text-[8px] font-mono text-white/50">{item}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button className="w-full flex items-center justify-between px-4 py-2.5 text-[9px] font-black uppercase text-black"
            style={{ clipPath: clip(6), background: guide.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
            Sepete Ekle
            <ChevronRight className="h-3 w-3" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
