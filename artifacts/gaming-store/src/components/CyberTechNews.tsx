import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Newspaper, ExternalLink, Clock, TrendingUp, Cpu, Monitor, Zap } from "lucide-react";

interface NewsItem {
  id: number;
  category: string;
  headline: string;
  summary: string;
  time: string;
  icon: React.ElementType;
  color: string;
  hot: boolean;
}

const NEWS: NewsItem[] = [
  { id: 1, category: "GPU", headline: "RTX 5090 Özellikleri Sızdı: 32GB GDDR7, 600W TDP", summary: "NVIDIA'nın yeni amiral gemisi GPU'sunun ilk teknik detayları ortaya çıktı. Blackwell mimarisi ile 2× daha hızlı.", time: "2 saat önce", icon: Monitor, color: "#00ff41", hot: true },
  { id: 2, category: "CPU", headline: "Ryzen 9 9950X Benchmark: Geekbench'te Rekor", summary: "AMD'nin Zen 5 mimarili yeni işlemcisi tek çekirdek performansında Intel'i geride bıraktı.", time: "4 saat önce", icon: Cpu, color: "#00d4ff", hot: true },
  { id: 3, category: "Piyasa", headline: "VRAM Fiyatları 2025'te %15 Düşebilir", summary: "Samsung ve Micron üretim kapasitesini artırırken analistler bellek fiyatlarında düşüş bekliyor.", time: "6 saat önce", icon: TrendingUp, color: "#a78bfa", hot: false },
  { id: 4, category: "Teknoloji", headline: "PCIe 7.0 Standardı Onaylandı: 512 GB/s Bant Genişliği", summary: "PCI-SIG, PCIe 7.0 standardını resmi olarak onayladı. 2026'dan itibaren ürünlerde görülecek.", time: "1 gün önce", icon: Zap, color: "#f59e0b", hot: false },
  { id: 5, category: "Monitor", headline: "LG 4K 240Hz OLED Monitör Geliyor: 0.02ms Yanıt", summary: "LG'nin yeni WOLED paneli Mayıs 2025'te piyasaya çıkıyor. Fiyatın rakiplerinden %20 düşük olması bekleniyor.", time: "1 gün önce", icon: Monitor, color: "#ec4899", hot: false },
  { id: 6, category: "Oyun", headline: "GTA VI PC Sistem Gereksinimleri Açıklandı", summary: "Rockstar, RTX 4070 veya RX 7900 XT minimum gereksinim olarak belirledi. 4K için RTX 4090 önerisi şaşırttı.", time: "2 gün önce", icon: Cpu, color: "#f97316", hot: true },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface CyberTechNewsProps {
  compact?: boolean;
  maxItems?: number;
}

export function CyberTechNews({ compact = false, maxItems = 5 }: CyberTechNewsProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx(i => (i + 1) % Math.min(NEWS.length, maxItems));
    }, 5000);
    return () => clearInterval(id);
  }, [paused, maxItems]);

  const items = NEWS.slice(0, maxItems);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Newspaper className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Teknoloji Haberleri</span>
        <div className="flex items-center gap-1 ml-auto">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[6px] font-mono text-white/20">CANLI</span>
        </div>
      </div>

      {/* Featured news */}
      <AnimatePresence mode="wait">
        <motion.div key={activeIdx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          onHoverStart={() => setPaused(true)}
          onHoverEnd={() => setPaused(false)}
          className="p-4 cursor-pointer group border-b border-white/4"
          style={{ background: `${items[activeIdx].color}04` }}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 flex items-center justify-center border shrink-0"
              style={{ clipPath: clip(6), borderColor: `${items[activeIdx].color}30`, background: `${items[activeIdx].color}12` }}>
              {(() => { const Icon = items[activeIdx].icon; return <Icon className="h-4 w-4" style={{ color: items[activeIdx].color }} />; })()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[6px] font-black border px-1.5 py-0.5"
                  style={{ clipPath: clip(3), color: items[activeIdx].color, borderColor: `${items[activeIdx].color}40`, background: `${items[activeIdx].color}10`, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {items[activeIdx].category}
                </span>
                {items[activeIdx].hot && (
                  <span className="text-[5px] font-black border border-red-500/30 bg-red-500/10 text-red-400 px-1.5 py-0.5"
                    style={{ clipPath: clip(2) }}>🔥 TREND</span>
                )}
              </div>
              <div className="text-[9px] font-bold text-white/75 leading-tight mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                {items[activeIdx].headline}
              </div>
              {!compact && (
                <div className="text-[7px] font-mono text-white/30 leading-relaxed">{items[activeIdx].summary}</div>
              )}
              <div className="flex items-center gap-1 mt-2">
                <Clock className="h-2.5 w-2.5 text-white/15" />
                <span className="text-[6px] font-mono text-white/15">{items[activeIdx].time}</span>
                <ExternalLink className="h-2.5 w-2.5 text-white/10 ml-auto group-hover:text-white/30 transition-colors" />
              </div>
            </div>
          </div>

          {/* Progress bar for auto-advance */}
          <div className="mt-3 h-0.5 bg-white/4">
            {!paused && (
              <motion.div className="h-full"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                key={`progress-${activeIdx}`}
                transition={{ duration: 5, ease: "linear" }}
                style={{ background: items[activeIdx].color }} />
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* News list */}
      <div className="divide-y divide-white/3">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <button key={item.id}
              onClick={() => setActiveIdx(i)}
              className="flex items-center gap-3 w-full px-4 py-2 hover:bg-white/2 transition-colors text-left"
              style={{ background: activeIdx === i ? `${item.color}04` : "transparent" }}>
              <div className={`w-1.5 h-1.5 rounded-full shrink-0`} style={{ background: activeIdx === i ? item.color : "rgba(255,255,255,0.1)" }} />
              <Icon className="h-3 w-3 shrink-0" style={{ color: activeIdx === i ? item.color : "rgba(255,255,255,0.15)" }} />
              <span className="text-[7px] font-mono flex-1 truncate" style={{ color: activeIdx === i ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.25)" }}>
                {item.headline}
              </span>
              <span className="text-[6px] font-mono text-white/15 shrink-0">{item.time}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
