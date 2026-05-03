import { motion } from "framer-motion";
import { Zap, Shield, Star, Crown, Flame, Medal } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TIERS = {
  bronze: { label: "Bronz", icon: Medal, color: "#cd7f32", rank: 1 },
  silver: { label: "Gümüş", icon: Shield, color: "#c0c0c0", rank: 2 },
  gold: { label: "Altın", icon: Star, color: "#fbbf24", rank: 3 },
  platinum: { label: "Platin", icon: Crown, color: "#00c8ff", rank: 4 },
  diamond: { label: "Elmas", icon: Zap, color: "#a78bfa", rank: 5 },
  legendary: { label: "Efsane", icon: Flame, color: "#ff2200", rank: 6 },
};

type Tier = keyof typeof TIERS;

interface Props {
  tier: Tier;
  xp?: number;
  xpMax?: number;
  size?: "sm" | "md" | "lg";
}

export function GamerTagBadge({ tier, xp = 0, xpMax = 1000, size = "md" }: Props) {
  const cfg = TIERS[tier];
  const isLg = size === "lg";
  const isSm = size === "sm";

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        animate={{ boxShadow: [`0 0 12px ${cfg.color}30`, `0 0 24px ${cfg.color}60`, `0 0 12px ${cfg.color}30`] }}
        transition={{ duration: 2, repeat: Infinity }}
        className={`flex flex-col items-center gap-1.5 border p-3 ${isLg ? "p-5" : isSm ? "p-2" : "p-3"}`}
        style={{ clipPath: clip(isLg ? 12 : 8), borderColor: `${cfg.color}35`, background: `${cfg.color}07` }}
      >
        <cfg.icon className={isLg ? "h-8 w-8" : isSm ? "h-4 w-4" : "h-6 w-6"} style={{ color: cfg.color }} />
        <div className="text-center">
          <div className={`font-mono font-black uppercase tracking-widest ${isLg ? "text-sm" : "text-[8px]"}`} style={{ color: cfg.color }}>
            {cfg.label}
          </div>
          <div className={`font-mono ${isLg ? "text-[7px]" : "text-[6px]"} text-white/15 uppercase`}>SEVİYE {cfg.rank * 10}</div>
        </div>
      </motion.div>

      {xp > 0 && (
        <div className="w-full max-w-[120px]">
          <div className="flex justify-between text-[6px] font-mono text-white/15 mb-1">
            <span>{xp} XP</span>
            <span>{xpMax} XP</span>
          </div>
          <div className="h-1 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
            <motion.div className="h-full"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (xp / xpMax) * 100)}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.color}60` }} />
          </div>
        </div>
      )}
    </div>
  );
}
