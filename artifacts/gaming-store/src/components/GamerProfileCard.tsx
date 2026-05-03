import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Zap, Star, Target, TrendingUp } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const RANKS = [
  { name: "Yeni Oyuncu", min: 0, max: 99, color: "#9ca3af" },
  { name: "Bronz", min: 100, max: 299, color: "#d97706" },
  { name: "Gümüş", min: 300, max: 699, color: "#9ca3af" },
  { name: "Altın", min: 700, max: 1499, color: "#fbbf24" },
  { name: "Platin", min: 1500, max: 2999, color: "#00c8ff" },
  { name: "Diamond", min: 3000, max: 9999, color: "#a78bfa" },
  { name: "LEGEND", min: 10000, max: Infinity, color: "#00ff41" },
];

function getRank(xp: number) {
  return RANKS.find(r => xp >= r.min && xp <= r.max) ?? RANKS[0];
}

interface Props {
  username?: string;
  totalSpent?: number;
  orderCount?: number;
  xp?: number;
  joinDate?: string;
}

export function GamerProfileCard({ username = "Misafir Oyuncu", totalSpent = 0, orderCount = 0, xp = 0, joinDate = "2024" }: Props) {
  const rank = getRank(xp);
  const nextRankIdx = RANKS.findIndex(r => r === rank) + 1;
  const nextRank = RANKS[nextRankIdx];
  const progress = nextRank ? ((xp - rank.min) / (nextRank.min - rank.min)) * 100 : 100;

  return (
    <div className="border border-white/8 bg-[#080808] overflow-hidden" style={{ clipPath: clip(14) }}>
      {/* Top glowing header */}
      <div className="relative px-5 py-4 border-b border-white/5" style={{ background: `linear-gradient(135deg, ${rank.color}08, transparent)` }}>
        <div className="absolute top-0 left-0 right-0 h-[1px]" style={{ background: `linear-gradient(90deg,transparent,${rank.color}30,transparent)` }} />

        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative w-14 h-14 flex items-center justify-center border-2"
            style={{ clipPath: clip(8), borderColor: `${rank.color}50`, background: `${rank.color}10` }}>
            <span className="text-2xl select-none">🎮</span>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 flex items-center justify-center text-[7px] font-mono font-black border"
              style={{ clipPath: clip(3), borderColor: `${rank.color}60`, background: "#000", color: rank.color }}>
              {RANKS.findIndex(r => r === rank) + 1}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest">/// OYUNCU</div>
            <div className="font-black text-lg text-white leading-tight" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{username}</div>
            <div className="font-mono font-black text-xs mt-0.5" style={{ color: rank.color }}>{rank.name} OYUNCU</div>
          </div>

          <div className="text-right">
            <div className="text-[7px] font-mono text-white/15 uppercase">XP</div>
            <div className="font-mono font-black text-xl" style={{ color: rank.color }}>{xp.toLocaleString()}</div>
          </div>
        </div>

        {/* XP Progress */}
        {nextRank && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[7px] font-mono text-white/20">{rank.name}</span>
              <span className="text-[7px] font-mono text-white/20">{nextRank.name}</span>
            </div>
            <div className="h-1.5 bg-white/5 relative overflow-hidden" style={{ clipPath: clip(2) }}>
              <motion.div className="h-full" style={{ background: rank.color, width: `${progress}%`, boxShadow: `0 0 8px ${rank.color}50` }}
                initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1.5, ease: "easeOut" }} />
            </div>
            <div className="text-[6px] font-mono text-white/10 mt-0.5 text-right">{nextRank.min - xp} XP kaldı</div>
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 divide-x divide-white/5">
        {[
          { icon: Trophy, label: "Sipariş", value: String(orderCount), color: "#fbbf24" },
          { icon: TrendingUp, label: "Harcama", value: `₺${totalSpent.toLocaleString()}`, color: "#00ff41" },
          { icon: Star, label: "Üyelik", value: joinDate, color: "#00c8ff" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="flex flex-col items-center gap-1 py-3 hover:bg-white/1 transition-colors">
            <Icon className="h-3 w-3" style={{ color }} />
            <div className="font-mono font-black text-xs" style={{ color }}>{value}</div>
            <div className="text-[6px] font-mono text-white/15 uppercase">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
