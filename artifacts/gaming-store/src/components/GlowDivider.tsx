import { motion } from "framer-motion";

interface Props {
  color?: string;
  height?: number;
  label?: string;
  animate?: boolean;
}

export function GlowDivider({ color = "#00ff41", height = 1, label, animate = true }: Props) {
  return (
    <div className="relative flex items-center gap-3 py-2">
      <motion.div
        className="flex-1"
        style={{ height, background: `linear-gradient(90deg, transparent, ${color}30, transparent)` }}
        animate={animate ? { opacity: [0.5, 1, 0.5] } : {}}
        transition={{ duration: 3, repeat: Infinity }}
      />
      {label && (
        <div className="shrink-0 text-[6px] font-mono text-white/10 uppercase tracking-[0.3em] flex items-center gap-2">
          <div className="w-1 h-1 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
          {label}
          <div className="w-1 h-1 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
        </div>
      )}
      <motion.div
        className="flex-1"
        style={{ height, background: `linear-gradient(90deg, transparent, ${color}30, transparent)` }}
        animate={animate ? { opacity: [0.5, 1, 0.5] } : {}}
        transition={{ duration: 3, repeat: Infinity, delay: 1.5 }}
      />
    </div>
  );
}
