import { motion } from "framer-motion";
import { Crown, Star, Shield, Award, Zap, MessageSquare, UserPlus } from "lucide-react";
import { CyberLoyaltyProgress } from "@/components/CyberLoyaltyProgress";

interface CyberUserCardProps {
  username?: string;
  level?: number;
  xp?: number;
  nextLevelXp?: number;
  joinDate?: string;
  orders?: number;
  spend?: number;
  tier?: string;
  compact?: boolean;
}

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberUserCard({
  username = "CYBER_PLAYER_42",
  level = 47,
  xp = 2340,
  nextLevelXp = 3000,
  joinDate = "Ocak 2022",
  orders = 23,
  spend = 45800,
  tier = "Altın",
  compact = false,
}: CyberUserCardProps) {
  const xpPct = Math.round((xp / nextLevelXp) * 100);
  const tierColors: Record<string, string> = {
    "Bronz": "#a78bfa", "Gümüş": "#94a3b8", "Altın": "#f59e0b",
    "Elmas": "#00d4ff", "Efsane": "#ff6b00",
  };
  const tierColor = tierColors[tier] ?? "#00ff41";

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      {/* Cover strip */}
      <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${tierColor}60, #00ff4120, transparent)` }} />

      <div className="p-4">
        {/* Avatar + info */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <div className="w-14 h-14 flex items-center justify-center border text-2xl"
              style={{ clipPath: clip(7), borderColor: `${tierColor}40`, background: `${tierColor}12` }}>
              👾
            </div>
            <div className="absolute -bottom-1 -right-1 border border-[#060606]"
              style={{ clipPath: clip(3), background: tierColor, padding: "2px 4px" }}>
              <span className="text-[5px] font-black text-black leading-none">{level}</span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-[11px] font-black text-white/80 truncate"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{username}</span>
              <span className="shrink-0 text-[6px] font-black border px-1.5 py-0.5 uppercase"
                style={{ color: tierColor, borderColor: `${tierColor}40`, background: `${tierColor}10` }}>{tier}</span>
            </div>
            <div className="text-[7px] font-mono text-white/25">Üye: {joinDate}</div>
            <div className="flex items-center gap-3 mt-1">
              <div className="text-[7px] font-mono">
                <span className="text-primary font-black">{orders}</span>
                <span className="text-white/20 ml-0.5">sipariş</span>
              </div>
              <div className="text-[7px] font-mono">
                <span className="text-primary font-black">{spend.toLocaleString("tr-TR")}₺</span>
                <span className="text-white/20 ml-0.5">harcama</span>
              </div>
            </div>
          </div>

          {!compact && (
            <div className="flex flex-col gap-1.5">
              <button className="p-1.5 border border-white/8 hover:border-primary/30 hover:bg-primary/6 transition-all" style={{ clipPath: clip(4) }}>
                <MessageSquare className="h-3 w-3 text-white/25 hover:text-primary" />
              </button>
              <button className="p-1.5 border border-white/8 hover:border-primary/30 hover:bg-primary/6 transition-all" style={{ clipPath: clip(4) }}>
                <UserPlus className="h-3 w-3 text-white/25 hover:text-primary" />
              </button>
            </div>
          )}
        </div>

        {/* XP bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[6px] font-mono text-white/20 uppercase">LVL {level} → LVL {level + 1}</span>
            <span className="text-[6px] font-mono text-white/20">{xp}/{nextLevelXp} XP</span>
          </div>
          <div className="h-1.5 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
            <motion.div className="h-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${xpPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{ background: `linear-gradient(90deg, #00ff4150, #00ff41)` }}>
              <motion.div className="absolute inset-0 opacity-30"
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.6),transparent)" }} />
            </motion.div>
          </div>
          <div className="text-[6px] font-mono text-white/15 text-right mt-0.5">{xpPct}% tamamlandı</div>
        </div>

        {!compact && <CyberLoyaltyProgress currentSpend={spend} compact />}
      </div>
    </div>
  );
}
