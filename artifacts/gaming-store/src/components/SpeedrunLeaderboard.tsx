import { useState } from "react";
import { motion } from "framer-motion";
import { Timer, Trophy, ChevronUp, ChevronDown, Minus } from "lucide-react";

interface RunEntry {
  rank: number;
  username: string;
  game: string;
  category: string;
  time: string;
  delta: string;
  trend: "up" | "down" | "same";
  avatar: string;
  verified: boolean;
}

const RUNS: RunEntry[] = [
  { rank: 1, username: "CyberRunner_TR", game: "Cyberpunk 2077", category: "Any%", time: "1:42:13", delta: "WR", trend: "same", avatar: "CR", verified: true },
  { rank: 2, username: "TekGamer99", game: "Elden Ring", category: "Any% No Major Glitches", time: "28:41", delta: "+0:03", trend: "up", avatar: "TG", verified: true },
  { rank: 3, username: "SpeedDemon_IST", game: "Dark Souls 3", category: "All Bosses", time: "1:54:22", delta: "+0:12", trend: "up", avatar: "SD", verified: false },
  { rank: 4, username: "NightCity_Run", game: "GTA V", category: "Classic%", time: "6:14:08", delta: "+2:15", trend: "down", avatar: "NC", verified: true },
  { rank: 5, username: "PixelHunter_AK", game: "Hollow Knight", category: "True Ending", time: "1:23:55", delta: "+0:45", trend: "same", avatar: "PH", verified: true },
];

const TREND_COLORS = { up: "#00ff41", down: "#ff4444", same: "#888888" };

export function SpeedrunLeaderboard() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Timer className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Speedrun Liderlik Tablosu
        </span>
        <div className="ml-auto flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[7px] font-mono text-primary/60">Canlı</span>
        </div>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-12 gap-1 px-3 py-1.5 bg-black/20 border-b border-white/4">
        {["#", "Oyuncu", "Oyun", "Kategori", "Süre", "±"].map((h, i) => (
          <div key={h} className={`text-[7px] font-mono text-white/20 uppercase ${[0,0,3,2,2,1][i] === 0 ? "col-span-1" : `col-span-${[0,0,3,2,2,1][i]}`}`}
            style={{ gridColumn: `span ${[1,3,3,2,2,1][i]}` }}>
            {h}
          </div>
        ))}
      </div>

      {/* Rows */}
      <div className="divide-y divide-white/4">
        {RUNS.map((run, i) => {
          const isHovered = hovered === i;
          const TrendIcon = run.trend === "up" ? ChevronUp : run.trend === "down" ? ChevronDown : Minus;
          return (
            <motion.div key={run.username}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`grid grid-cols-12 gap-1 items-center px-3 py-2.5 transition-colors cursor-pointer ${isHovered ? "bg-primary/5" : ""}`}>

              {/* Rank */}
              <div className="col-span-1">
                {run.rank === 1 ? (
                  <Trophy className="h-3 w-3 text-yellow-400" />
                ) : (
                  <span className="text-[9px] font-mono text-white/30">{run.rank}</span>
                )}
              </div>

              {/* Username */}
              <div className="col-span-3 flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-[7px] font-black shrink-0"
                  style={{ background: `${TREND_COLORS[run.trend]}20`, color: TREND_COLORS[run.trend], border: `1px solid ${TREND_COLORS[run.trend]}40` }}>
                  {run.avatar}
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-bold text-white/70 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{run.username}</div>
                  {run.verified && <div className="text-[6px] font-mono text-primary/40">✓ doğrulandı</div>}
                </div>
              </div>

              {/* Game */}
              <div className="col-span-3 text-[8px] font-mono text-white/35 truncate">{run.game}</div>

              {/* Category */}
              <div className="col-span-2 text-[7px] font-mono text-white/25 truncate">{run.category}</div>

              {/* Time */}
              <div className="col-span-2 text-[10px] font-black font-mono text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{run.time}</div>

              {/* Delta */}
              <div className="col-span-1 flex items-center">
                <TrendIcon className="h-2.5 w-2.5" style={{ color: TREND_COLORS[run.trend] }} />
                <span className="text-[7px] font-mono" style={{ color: TREND_COLORS[run.trend] }}>{run.delta}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
