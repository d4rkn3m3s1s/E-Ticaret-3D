import { motion } from "framer-motion";
import { ReactNode } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  label: string;
  value: string | number;
  change?: number;
  icon?: ReactNode;
  color?: string;
  suffix?: string;
  prefix?: string;
  index?: number;
}

export function KeyMetricCard({ label, value, change, icon, color = "#00ff41", suffix = "", prefix = "", index = 0 }: Props) {
  const trend = change === undefined ? null : change > 0 ? "up" : change < 0 ? "down" : "flat";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="group relative border border-white/5 bg-[#080808] p-4 overflow-hidden hover:border-white/10 transition-all"
      style={{ clipPath: clip(10) }}
    >
      {/* Hover glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 0 0, ${color}05, transparent 70%)` }} />
      {/* Top line */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${color}20, transparent)` }} />

      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest mb-1">{label}</div>
          <div className="font-mono font-black text-2xl leading-none" style={{ color }}>
            {prefix}{typeof value === "number" ? value.toLocaleString() : value}{suffix}
          </div>
          {change !== undefined && (
            <div className={`flex items-center gap-1 mt-1.5 text-[7px] font-mono ${trend === "up" ? "text-green-400" : trend === "down" ? "text-red-400" : "text-white/20"}`}>
              {trend === "up" ? <TrendingUp className="h-2.5 w-2.5" /> : trend === "down" ? <TrendingDown className="h-2.5 w-2.5" /> : <Minus className="h-2.5 w-2.5" />}
              {Math.abs(change)}% geçen aya göre
            </div>
          )}
        </div>
        {icon && (
          <div className="w-9 h-9 flex items-center justify-center border shrink-0"
            style={{ clipPath: clip(6), borderColor: `${color}20`, background: `${color}06` }}>
            <span style={{ color }}>{icon}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
