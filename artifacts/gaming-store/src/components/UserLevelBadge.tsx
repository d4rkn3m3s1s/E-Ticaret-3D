import { motion } from "framer-motion";
import { Shield, Star, Zap, Crown, Flame } from "lucide-react";

interface UserLevelBadgeProps {
  level: number;
  xp: number;
  nextLevelXp: number;
  username?: string;
  compact?: boolean;
}

const LEVEL_CONFIG = [
  { min: 1, max: 9, label: "Rookie", color: "#888888", icon: Shield, glow: "#88888830" },
  { min: 10, max: 24, label: "Challenger", color: "#4fc3f7", icon: Star, glow: "#4fc3f730" },
  { min: 25, max: 49, label: "Elite", color: "#00ff41", icon: Zap, glow: "#00ff4130" },
  { min: 50, max: 74, label: "Legend", color: "#ff6b00", icon: Flame, glow: "#ff6b0030" },
  { min: 75, max: 100, label: "Immortal", color: "#ff00aa", icon: Crown, glow: "#ff00aa30" },
];

function getLevelConfig(level: number) {
  return LEVEL_CONFIG.find(c => level >= c.min && level <= c.max) ?? LEVEL_CONFIG[0];
}

export function UserLevelBadge({ level, xp, nextLevelXp, username, compact = false }: UserLevelBadgeProps) {
  const cfg = getLevelConfig(level);
  const Icon = cfg.icon;
  const pct = Math.min(100, Math.round((xp / nextLevelXp) * 100));

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="relative w-7 h-7 flex items-center justify-center border"
          style={{
            clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
            background: `${cfg.color}15`,
            borderColor: `${cfg.color}40`,
          }}>
          <Icon className="h-3 w-3" style={{ color: cfg.color }} />
        </div>
        <div>
          <div className="text-[8px] font-black uppercase" style={{ color: cfg.color, fontFamily: "'Barlow Condensed',sans-serif" }}>{cfg.label}</div>
          <div className="text-[7px] font-mono text-white/30">LVL {level}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-white/8 bg-[#060606] p-4 space-y-3 overflow-hidden relative"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl pointer-events-none"
        style={{ background: cfg.glow, transform: "translate(50%, -50%)" }} />

      <div className="flex items-center gap-3">
        {/* Hexagon icon */}
        <div className="relative w-12 h-12 flex items-center justify-center"
          style={{
            clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
            background: `linear-gradient(135deg, ${cfg.color}25, ${cfg.color}08)`,
            border: `1px solid ${cfg.color}40`,
          }}>
          <Icon className="h-5 w-5" style={{ color: cfg.color }} />
        </div>

        <div className="flex-1 min-w-0">
          {username && <div className="text-xs font-bold text-white/70 mb-0.5">{username}</div>}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black" style={{ color: cfg.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
              {cfg.label}
            </span>
            <span className="text-[10px] font-mono text-white/30">LVL {level}</span>
          </div>
        </div>

        {/* XP badge */}
        <div className="text-right shrink-0">
          <div className="text-[7px] font-mono text-white/25 uppercase">XP</div>
          <div className="text-xs font-black font-mono" style={{ color: cfg.color }}>{xp.toLocaleString("tr-TR")}</div>
        </div>
      </div>

      {/* XP bar */}
      <div className="space-y-1">
        <div className="flex justify-between">
          <span className="text-[7px] font-mono text-white/20">{xp.toLocaleString("tr-TR")} XP</span>
          <span className="text-[7px] font-mono text-white/20">{nextLevelXp.toLocaleString("tr-TR")} XP gerekli</span>
        </div>
        <div className="h-1.5 bg-white/5 overflow-hidden" style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
          <motion.div className="h-full relative overflow-hidden"
            style={{ background: `linear-gradient(90deg,${cfg.color},${cfg.color}aa)` }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}>
            <div className="absolute inset-0 opacity-60"
              style={{ background: "linear-gradient(90deg,transparent 0%,rgba(255,255,255,0.3) 50%,transparent 100%)", animation: "shimmer 2s infinite" }} />
          </motion.div>
        </div>
        <div className="text-center text-[7px] font-mono text-white/20">{pct}% tamamlandı</div>
      </div>
    </div>
  );
}
