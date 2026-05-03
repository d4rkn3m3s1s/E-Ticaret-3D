import { motion } from "framer-motion";

interface Props {
  size?: number;
  color?: string;
  label?: string;
}

export function CyberLoader({ size = 40, color = "#00ff41", label = "Yükleniyor..." }: Props) {
  const r = size / 2 - 4;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={3} />
          <motion.circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke={color} strokeWidth={3} strokeLinecap="butt"
            strokeDasharray={`${circ * 0.25} ${circ * 0.75}`}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: `${size / 2}px ${size / 2}px`, filter: `drop-shadow(0 0 4px ${color}80)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: color }} />
        </div>
      </div>
      {label && <div className="text-[7px] font-mono uppercase tracking-widest" style={{ color }}>{label}</div>}
    </div>
  );
}
