import { motion } from "framer-motion";
import { TrendingUp, Award, Flame } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type Variant = "bestseller" | "trending" | "hot" | "new" | "deal";

const CONFIGS: Record<Variant, { label: string; color: string; icon: typeof TrendingUp }> = {
  bestseller: { label: "EN ÇOK SATAN", color: "#fbbf24", icon: Award },
  trending:   { label: "TREND", color: "#00c8ff", icon: TrendingUp },
  hot:        { label: "ÇOK SICAK", color: "#ef4444", icon: Flame },
  new:        { label: "YENİ", color: "#00ff41", icon: TrendingUp },
  deal:       { label: "FIRSAT", color: "#a78bfa", icon: Award },
};

interface Props {
  variant: Variant;
  animate?: boolean;
}

export function TopSellersBadge({ variant, animate = true }: Props) {
  const cfg = CONFIGS[variant];
  return (
    <motion.div
      initial={animate ? { scale: 0, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className="inline-flex items-center gap-1 px-2 py-0.5"
      style={{ clipPath: clip(4), background: `${cfg.color}15`, border: `1px solid ${cfg.color}30` }}
    >
      <cfg.icon className="h-2 w-2" style={{ color: cfg.color }} />
      <span className="text-[7px] font-mono font-black uppercase tracking-widest" style={{ color: cfg.color }}>
        {cfg.label}
      </span>
    </motion.div>
  );
}
