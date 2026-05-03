import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Crown, Star, TrendingUp, Medal, Flame } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  username: string;
  avatar: string;
  score: number;
  badge: string;
  change: number;
  level: number;
}

const ENTRIES: LeaderboardEntry[] = [
  { rank: 1, username: "ShadowByte_TR", avatar: "🐉", score: 128450, badge: "Efsane", change: 0, level: 99 },
  { rank: 2, username: "NeonPulse", avatar: "⚡", score: 115820, badge: "Usta", change: 1, level: 87 },
  { rank: 3, username: "CryptoGamer", avatar: "🔮", score: 98340, badge: "Usta", change: -1, level: 82 },
  { rank: 4, username: "PixelHunter", avatar: "🎯", score: 87650, badge: "Uzman", change: 2, level: 75 },
  { rank: 5, username: "GlitchWolf", avatar: "🐺", score: 76230, badge: "Uzman", change: 0, level: 70 },
  { rank: 6, username: "QuantumX", avatar: "🚀", score: 65890, badge: "Gelişmiş", change: 3, level: 63 },
  { rank: 7, username: "VoidRunner", avatar: "🌑", score: 54420, badge: "Gelişmiş", change: -2, level: 58 },
  { rank: 8, username: "TekdenFan", avatar: "🎮", score: 43100, badge: "Standart", change: 1, level: 45 },
];

const BADGE_COLORS: Record<string, string> = {
  "Efsane": "#facc15",
  "Usta": "#a78bfa",
  "Uzman": "#00d4ff",
  "Gelişmiş": "#00ff41",
  "Standart": "rgba(255,255,255,0.3)",
};

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const FILTERS = ["Tümü", "Aylık", "Haftalık", "Günlük"];

export function CyberLeaderboard() {
  const [filter, setFilter] = useState("Tümü");
  const [highlighted, setHighlighted] = useState<number | null>(null);

  const top3 = ENTRIES.slice(0, 3);
  const rest = ENTRIES.slice(3);

  const rankColors = ["#facc15", "#94a3b8", "#cd7f32"];
  const RankIcons = [Crown, Medal, Star];

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Trophy className="h-3.5 w-3.5 text-yellow-400" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Alışveriş Liderlik Tablosu</span>
        </div>
        <div className="flex gap-1">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-2 py-0.5 text-[6px] font-black uppercase transition-all"
              style={{
                clipPath: clip(3),
                background: filter === f ? "rgba(250,204,21,0.1)" : "transparent",
                border: `1px solid ${filter === f ? "rgba(250,204,21,0.3)" : "rgba(255,255,255,0.06)"}`,
                color: filter === f ? "#facc15" : "rgba(255,255,255,0.2)",
                fontFamily: "'Barlow Condensed',sans-serif",
              }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 podium */}
      <div className="flex items-end justify-center gap-2 px-4 pt-4 pb-2">
        {[top3[1], top3[0], top3[2]].map((entry, podiumIdx) => {
          const realRank = podiumIdx === 0 ? 2 : podiumIdx === 1 ? 1 : 3;
          const height = podiumIdx === 1 ? "h-20" : "h-14";
          const color = rankColors[realRank - 1];
          const RankIcon = RankIcons[realRank - 1];
          return (
            <div key={entry.rank} className="flex flex-col items-center gap-1" style={{ flex: podiumIdx === 1 ? 1.2 : 1 }}>
              <div className="text-2xl">{entry.avatar}</div>
              <div className="text-[7px] font-black text-white/60 truncate w-full text-center"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{entry.username}</div>
              <div className="text-[6px] font-mono text-white/25">{(entry.score / 1000).toFixed(1)}K</div>
              <div className={`w-full ${height} flex items-center justify-center border`}
                style={{ clipPath: clip(6), borderColor: `${color}40`, background: `${color}10` }}>
                <RankIcon className="h-5 w-5" style={{ color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Rest of leaderboard */}
      <div className="divide-y divide-white/3 px-2 pb-2">
        <AnimatePresence>
          {rest.map((entry, i) => {
            const badgeColor = BADGE_COLORS[entry.badge] ?? "rgba(255,255,255,0.3)";
            return (
              <motion.div key={entry.rank}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onHoverStart={() => setHighlighted(entry.rank)}
                onHoverEnd={() => setHighlighted(null)}
                className="flex items-center gap-2.5 px-2 py-2 rounded cursor-pointer transition-colors"
                style={{ background: highlighted === entry.rank ? "rgba(255,255,255,0.03)" : "transparent" }}>

                <div className="w-5 text-center text-[9px] font-black font-mono text-white/25"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>#{entry.rank}</div>
                <div className="text-base">{entry.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[8px] font-black text-white/60 truncate"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{entry.username}</div>
                  <div className="flex items-center gap-1">
                    <span className="text-[6px] font-mono border px-1 py-px"
                      style={{ clipPath: clip(2), borderColor: `${badgeColor}30`, color: badgeColor, background: `${badgeColor}10` }}>
                      {entry.badge}
                    </span>
                    <span className="text-[6px] font-mono text-white/15">Lv.{entry.level}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[8px] font-black font-mono text-white/50"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {(entry.score / 1000).toFixed(1)}K
                  </div>
                  <div className="flex items-center gap-0.5 justify-end">
                    {entry.change > 0
                      ? <><TrendingUp className="h-2 w-2 text-primary" /><span className="text-[6px] font-mono text-primary">+{entry.change}</span></>
                      : entry.change < 0
                      ? <><Flame className="h-2 w-2 text-red-400" /><span className="text-[6px] font-mono text-red-400">{entry.change}</span></>
                      : <span className="text-[6px] font-mono text-white/15">—</span>}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
