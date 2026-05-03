import { motion } from "framer-motion";

interface BarStat {
  label: string;
  value: number;
  max?: number;
  color: string;
}

interface Props {
  stats: BarStat[];
  title?: string;
}

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function ProductProgressBar({ stats, title }: Props) {
  return (
    <div className="space-y-3">
      {title && (
        <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider">{title}</div>
      )}
      {stats.map(({ label, value, max = 100, color }) => {
        const pct = Math.min(100, (value / max) * 100);
        return (
          <div key={label} className="flex items-center gap-3">
            <div className="w-24 shrink-0 text-[9px] font-mono text-white/30">{label}</div>
            <div className="flex-1 h-1.5 bg-white/4 relative overflow-hidden" style={{ clipPath: clip(1) }}>
              <motion.div
                className="h-full"
                style={{ background: color }}
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              />
              {/* Shimmer */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                style={{ animation: "tg-shimmer 2s ease-in-out infinite", backgroundSize: "200% 100%" }} />
            </div>
            <div className="w-8 shrink-0 text-right font-mono font-black text-[9px]" style={{ color }}>
              {value}
            </div>
          </div>
        );
      })}
    </div>
  );
}
