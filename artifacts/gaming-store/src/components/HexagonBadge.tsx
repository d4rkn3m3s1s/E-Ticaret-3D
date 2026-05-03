import { ReactNode } from "react";
import { motion } from "framer-motion";

interface Props {
  children: ReactNode;
  color?: string;
  size?: number;
  animate?: boolean;
}

export function HexagonBadge({ children, color = "#00ff41", size = 48, animate = false }: Props) {
  const h = size;
  const w = h * (2 / Math.sqrt(3));
  const points = [
    [w / 2, 0],
    [w, h / 4],
    [w, (h * 3) / 4],
    [w / 2, h],
    [0, (h * 3) / 4],
    [0, h / 4],
  ].map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: w, height: h }}>
      <motion.svg width={w} height={h} className="absolute inset-0"
        animate={animate ? { filter: [`drop-shadow(0 0 4px ${color}40)`, `drop-shadow(0 0 8px ${color}80)`, `drop-shadow(0 0 4px ${color}40)`] } : {}}
        transition={{ duration: 2, repeat: Infinity }}>
        <polygon points={points} fill={`${color}10`} stroke={`${color}40`} strokeWidth="1.5" />
      </motion.svg>
      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
