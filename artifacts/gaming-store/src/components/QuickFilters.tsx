import { motion } from "framer-motion";
import { Zap, TrendingUp, Star, Tag, Package, Clock } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const FILTERS = [
  { label: "Flash Satış", icon: Zap, color: "#ef4444", value: "flash" },
  { label: "En Popüler", icon: TrendingUp, color: "#00ff41", value: "popular" },
  { label: "En Çok Puan", icon: Star, color: "#fbbf24", value: "top-rated" },
  { label: "İndirimli", icon: Tag, color: "#a78bfa", value: "on-sale" },
  { label: "Stokta Var", icon: Package, color: "#00c8ff", value: "in-stock" },
  { label: "Yeni Gelenler", icon: Clock, color: "#34d399", value: "new" },
];

interface Props {
  active?: string;
  onSelect: (val: string) => void;
}

export function QuickFilters({ active, onSelect }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      {FILTERS.map((f, i) => {
        const isActive = active === f.value;
        return (
          <motion.button
            key={f.value}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(isActive ? "" : f.value)}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 border transition-all"
            style={{
              clipPath: clip(6),
              borderColor: isActive ? `${f.color}50` : "rgba(255,255,255,0.06)",
              background: isActive ? `${f.color}10` : "transparent",
            }}
          >
            <f.icon className="h-3 w-3" style={{ color: isActive ? f.color : "rgba(255,255,255,0.25)" }} />
            <span className="text-[8px] font-mono font-black uppercase tracking-wider whitespace-nowrap"
              style={{ color: isActive ? f.color : "rgba(255,255,255,0.3)" }}>
              {f.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
