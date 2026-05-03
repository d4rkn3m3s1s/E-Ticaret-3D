import { motion } from "framer-motion";

const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  value: number;
  max?: number;
  color?: string;
  height?: number;
  label?: string;
  showValue?: boolean;
  animate?: boolean;
  striped?: boolean;
  glow?: boolean;
}

export function CyberProgressBar({ value, max = 100, color = "#00ff41", height = 6, label, showValue = false, animate = true, glow = true }: Props) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="space-y-1">
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-[7px] font-mono text-white/25 uppercase tracking-wider">{label}</span>}
          {showValue && <span className="text-[7px] font-mono font-black" style={{ color }}>{value}/{max}</span>}
        </div>
      )}
      <div className="relative w-full bg-white/4 overflow-hidden" style={{ height, clipPath: clip(Math.ceil(height / 2)) }}>
        <motion.div
          className="h-full"
          initial={animate ? { width: 0 } : { width: `${pct}%` }}
          whileInView={animate ? { width: `${pct}%` } : undefined}
          animate={!animate ? { width: `${pct}%` } : undefined}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{
            background: `linear-gradient(90deg, ${color}80, ${color})`,
            boxShadow: glow ? `0 0 ${height * 2}px ${color}60` : undefined,
          }}
        />
        {/* Animated shimmer */}
        <motion.div
          className="absolute inset-y-0 w-8"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)" }}
          animate={{ x: ["-32px", "100%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
        />
      </div>
    </div>
  );
}
