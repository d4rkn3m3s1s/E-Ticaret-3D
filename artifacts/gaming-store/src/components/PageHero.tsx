import { motion } from "framer-motion";
import { ReactNode } from "react";

const clip = (s = 12) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  badge?: string;
  title: string;
  subtitle?: string;
  color?: string;
  icon?: ReactNode;
  stats?: Array<{ label: string; value: string }>;
  actions?: ReactNode;
}

export function PageHero({ badge, title, subtitle, color = "#00ff41", icon, stats, actions }: Props) {
  return (
    <div className="relative py-12 border-b border-white/5 overflow-hidden bg-[#050505]">
      {/* Background grid */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{ backgroundImage: `linear-gradient(${color} 1px,transparent 1px),linear-gradient(90deg,${color} 1px,transparent 1px)`, backgroundSize: "40px 40px" }} />
      {/* Radial glow */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none"
        style={{ background: `radial-gradient(ellipse,${color}05,transparent 70%)` }} />
      {/* Top border glow */}
      <div className="absolute top-0 left-0 right-0 h-[1px]"
        style={{ background: `linear-gradient(90deg,transparent,${color}20,transparent)` }} />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl">
          {badge && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 border mb-4"
              style={{ clipPath: clip(6), borderColor: `${color}25`, background: `${color}08` }}>
              {icon}
              <span className="text-[8px] font-mono font-black uppercase tracking-widest" style={{ color: `${color}80` }}>
                {badge}
              </span>
            </motion.div>
          )}

          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
            className="font-mono font-black text-4xl md:text-5xl tracking-wider text-white mb-2"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            {title}
          </motion.h1>

          {subtitle && (
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
              className="text-sm text-white/30 font-mono mb-6">
              {subtitle}
            </motion.p>
          )}

          {stats && stats.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
              className="flex items-center gap-6 mb-6">
              {stats.map(s => (
                <div key={s.label}>
                  <div className="font-mono font-black text-xl" style={{ color }}>{s.value}</div>
                  <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider">{s.label}</div>
                </div>
              ))}
            </motion.div>
          )}

          {actions && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
              {actions}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
