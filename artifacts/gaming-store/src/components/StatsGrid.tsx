import { motion } from "framer-motion";
import { ReactNode } from "react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Stat {
  label: string;
  value: string | number;
  icon?: ReactNode;
  color?: string;
  change?: number;
  suffix?: string;
  prefix?: string;
}

interface Props {
  stats: Stat[];
  cols?: 2 | 3 | 4;
}

export function StatsGrid({ stats, cols = 4 }: Props) {
  const gridCols = { 2: "grid-cols-2", 3: "grid-cols-2 md:grid-cols-3", 4: "grid-cols-2 md:grid-cols-4" }[cols];

  return (
    <div className={`grid ${gridCols} gap-2`}>
      {stats.map((stat, i) => (
        <motion.div key={stat.label}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06 }}
          className="relative border border-white/5 bg-[#080808] p-3 overflow-hidden group hover:border-white/10 transition-all"
          style={{ clipPath: clip(8) }}
        >
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: `radial-gradient(ellipse at 50% 0, ${stat.color ?? "#00ff41"}05, transparent 70%)` }} />
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[6px] font-mono text-white/15 uppercase tracking-widest mb-1">{stat.label}</div>
              <div className="font-mono font-black text-xl leading-none" style={{ color: stat.color ?? "#00ff41" }}>
                {stat.prefix}{typeof stat.value === "number" ? stat.value.toLocaleString() : stat.value}{stat.suffix}
              </div>
              {stat.change !== undefined && (
                <div className={`text-[6px] font-mono mt-1 ${stat.change >= 0 ? "text-green-400/60" : "text-red-400/60"}`}>
                  {stat.change >= 0 ? "↑" : "↓"} {Math.abs(stat.change)}%
                </div>
              )}
            </div>
            {stat.icon && (
              <div className="opacity-20 group-hover:opacity-50 transition-opacity" style={{ color: stat.color ?? "#00ff41" }}>
                {stat.icon}
              </div>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
