import { motion } from "framer-motion";
import { TrendingUp, Clock, Search, Zap } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TRENDING = ["RTX 4090", "Ryzen 7 9800X3D", "DDR5 RAM", "NVMe SSD", "1080p 360Hz", "Mini ITX case"];
const CATEGORIES = ["Ekran Kartı", "İşlemci", "Anakart", "RAM", "SSD", "Soğutma", "Güç Kaynağı", "Kasa"];

interface Props {
  recent?: string[];
  onSelect: (q: string) => void;
}

export function SearchSuggestions({ recent = [], onSelect }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      className="absolute top-full left-0 right-0 mt-1 border border-white/8 bg-[#080808] shadow-2xl z-50 overflow-hidden"
      style={{ clipPath: clip(10), boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}
    >
      {recent.length > 0 && (
        <div className="px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-1.5 mb-2">
            <Clock className="h-3 w-3 text-white/15" />
            <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest">Son Aramalar</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recent.slice(0, 6).map(q => (
              <button key={q} onClick={() => onSelect(q)}
                className="px-2 py-1 text-[8px] font-mono text-white/30 border border-white/6 hover:border-white/15 hover:text-white/50 transition-all"
                style={{ clipPath: clip(3) }}>
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-1.5 mb-2">
          <TrendingUp className="h-3 w-3 text-primary/40" />
          <span className="text-[7px] font-mono text-primary/40 uppercase tracking-widest">Trend Aramalar</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TRENDING.map(q => (
            <button key={q} onClick={() => onSelect(q)}
              className="flex items-center gap-1 px-2 py-1 text-[8px] font-mono text-white/30 border border-white/6 hover:border-primary/20 hover:text-primary/60 transition-all"
              style={{ clipPath: clip(3) }}>
              <Zap className="h-2 w-2 text-primary/40" />
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-3">
        <div className="flex items-center gap-1.5 mb-2">
          <Search className="h-3 w-3 text-white/15" />
          <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest">Kategoriler</span>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => onSelect(cat)}
              className="px-2 py-1.5 text-[8px] font-mono text-white/25 border border-white/4 hover:border-white/12 hover:text-white/50 hover:bg-white/2 transition-all text-center"
              style={{ clipPath: clip(3) }}>
              {cat}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
