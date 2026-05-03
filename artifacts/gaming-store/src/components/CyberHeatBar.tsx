import { motion } from "framer-motion";
import { Flame, TrendingUp } from "lucide-react";

interface HeatEntry {
  label: string;
  value: number;
  maxValue?: number;
  color?: string;
  suffix?: string;
}

interface CyberHeatBarProps {
  title?: string;
  entries: HeatEntry[];
  color?: string;
}

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberHeatBar({ title = "Isı Haritası", entries, color = "#ff6b00" }: CyberHeatBarProps) {
  const maxVal = Math.max(...entries.map(e => e.maxValue ?? e.value));

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(10) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Flame className="h-3.5 w-3.5" style={{ color }} />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{title}</span>
      </div>
      <div className="p-4 space-y-2.5">
        {entries.map((entry, i) => {
          const pct = (entry.value / maxVal) * 100;
          const entryColor = entry.color ?? color;
          const heat = pct > 80 ? "#ef4444" : pct > 60 ? "#f59e0b" : pct > 40 ? "#00d4ff" : entryColor;
          return (
            <motion.div key={entry.label}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[8px] font-mono text-white/40">{entry.label}</span>
                <div className="flex items-center gap-1">
                  {pct > 70 && <TrendingUp className="h-2.5 w-2.5" style={{ color: heat }} />}
                  <span className="text-[8px] font-mono font-black" style={{ color: heat }}>
                    {entry.value.toLocaleString("tr-TR")}{entry.suffix ?? ""}
                  </span>
                </div>
              </div>
              <div className="h-2 bg-white/4 overflow-hidden relative" style={{ clipPath: clip(2) }}>
                <motion.div className="h-full absolute inset-y-0 left-0"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: i * 0.06 + 0.2, duration: 0.6 }}
                  style={{ background: `linear-gradient(90deg, ${heat}40, ${heat})` }} />
                {/* Heat segments */}
                <div className="absolute inset-0 opacity-10" style={{
                  backgroundImage: "repeating-linear-gradient(90deg,transparent,transparent 8px,rgba(0,0,0,0.5) 8px,rgba(0,0,0,0.5) 9px)",
                }} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
