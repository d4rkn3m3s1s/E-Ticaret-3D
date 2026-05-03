import { motion } from "framer-motion";
import { Calendar, Zap, Star, Package } from "lucide-react";

interface TimelineEntry {
  date: string;
  title: string;
  desc: string;
  type: "release" | "update" | "sale" | "event";
  color: string;
  badge?: string;
}

const TIMELINE: TimelineEntry[] = [
  { date: "Mayıs 2026", title: "RTX 5090 Ti Duyurusu", desc: "NVIDIA'nın en güçlü GPU'su resmen açıklandı. 32GB GDDR7 bellek.", type: "release", color: "#00ff41", badge: "YENİ" },
  { date: "Nis 2026", title: "Ryzen 9 10000X Stok", desc: "AMD'nin yeni nesil amiral gemisi işlemcisi raflarda!", type: "release", color: "#00d4ff" },
  { date: "Mar 2026", title: "Tekden 5. Yıl İndirimi", desc: "Siteye özel 5 gün boyunca tüm ürünlerde %20 indirim yapıldı.", type: "sale", color: "#f59e0b", badge: "BİTTİ" },
  { date: "Şub 2026", title: "Hızlı Kargo Lansmanı", desc: "İstanbul ve Ankara'da aynı gün teslimat başladı.", type: "event", color: "#a78bfa" },
  { date: "Oca 2026", title: "Platform v3.0 Yayınlandı", desc: "Yeni arayüz, gelişmiş filtreleme ve AI ürün öneri sistemi.", type: "update", color: "#ff6b00" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TYPE_ICONS = { release: Package, update: Zap, sale: Star, event: Calendar };

export function CyberProductTimeline() {
  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Calendar className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Platform Zaman Çizelgesi</span>
      </div>

      <div className="p-4 relative">
        {/* Vertical line */}
        <div className="absolute left-8 top-4 bottom-4 w-px bg-white/6" />

        <div className="space-y-5">
          {TIMELINE.map((entry, i) => {
            const Icon = TYPE_ICONS[entry.type];
            return (
              <motion.div key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex gap-4 relative">

                {/* Icon node */}
                <div className="w-8 h-8 flex items-center justify-center border shrink-0 z-10"
                  style={{ clipPath: clip(4), borderColor: `${entry.color}30`, background: `${entry.color}10` }}>
                  <Icon className="h-3 w-3" style={{ color: entry.color }} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[7px] font-mono text-white/20">{entry.date}</span>
                    {entry.badge && (
                      <span className="text-[6px] font-black uppercase px-1.5 py-0.5 border"
                        style={{ color: entry.color, borderColor: `${entry.color}30`, background: `${entry.color}10` }}>
                        {entry.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-[9px] font-bold text-white/70 leading-tight mb-0.5"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{entry.title}</div>
                  <div className="text-[7px] font-mono text-white/25 leading-relaxed">{entry.desc}</div>
                </div>

                {/* Color dot on line */}
                <div className="absolute left-[14px] top-[14px] w-2 h-2 rounded-full z-20 ring-4 ring-[#060606]"
                  style={{ background: entry.color }} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
