import { motion } from "framer-motion";
import { Zap } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  points: number;
  size?: "xs" | "sm" | "md";
  animate?: boolean;
}

export function RewardPointsBadge({ points, size = "sm", animate = false }: Props) {
  const isXs = size === "xs";
  const isMd = size === "md";
  const textSize = isXs ? "text-[6px]" : isMd ? "text-[10px]" : "text-[7px]";
  const iconSize = isXs ? "h-2 w-2" : isMd ? "h-3 w-3" : "h-2.5 w-2.5";
  const px = isXs ? "px-1.5 py-0.5" : isMd ? "px-3 py-1.5" : "px-2 py-1";

  return (
    <motion.div
      animate={animate ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
      className={`inline-flex items-center gap-1 ${px} border`}
      style={{ clipPath: clip(isXs ? 3 : 4), borderColor: "rgba(251,191,36,0.3)", background: "rgba(251,191,36,0.08)" }}
    >
      <Zap className={`${iconSize} text-amber-400 shrink-0`} fill="currentColor" />
      <span className={`font-mono font-black uppercase tracking-wider ${textSize} text-amber-400`}>
        +{points.toLocaleString()} puan
      </span>
    </motion.div>
  );
}
