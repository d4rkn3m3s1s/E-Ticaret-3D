import { motion } from "framer-motion";
import { Gamepad2, Trophy, Clock, Target, TrendingUp, Zap } from "lucide-react";

interface GameStat {
  game: string;
  hours: number;
  rank: string;
  winRate: number;
  kda: number;
  emoji: string;
  color: string;
}

const STATS: GameStat[] = [
  { game: "Valorant", hours: 1247, rank: "Diamond 2", winRate: 58, kda: 1.84, emoji: "🎯", color: "#ef4444" },
  { game: "CS2", hours: 3402, rank: "Global Elite", winRate: 62, kda: 2.1, emoji: "💥", color: "#f59e0b" },
  { game: "Apex Legends", hours: 892, rank: "Platinum", winRate: 45, kda: 1.2, emoji: "🦾", color: "#00d4ff" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberGamingStats() {
  const totalHours = STATS.reduce((s, g) => s + g.hours, 0);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Oyun İstatistiklerim</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-2.5 w-2.5 text-white/20" />
          <span className="text-[7px] font-mono text-white/20">{totalHours.toLocaleString("tr-TR")} saat</span>
        </div>
      </div>

      <div className="divide-y divide-white/4">
        {STATS.map((game, i) => (
          <motion.div key={game.game}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="p-4">

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 flex items-center justify-center border text-xl"
                style={{ clipPath: clip(5), borderColor: `${game.color}30`, background: `${game.color}0a` }}>
                {game.emoji}
              </div>
              <div className="flex-1">
                <div className="text-[10px] font-black text-white/70 mb-0.5"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{game.game}</div>
                <div className="flex items-center gap-2">
                  <span className="text-[7px] font-mono border px-1.5 py-0.5"
                    style={{ color: game.color, borderColor: `${game.color}30`, background: `${game.color}08` }}>
                    {game.rank}
                  </span>
                  <span className="text-[6px] font-mono text-white/20">{game.hours}s</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: Target, label: "Kazanma %", value: `${game.winRate}%`, color: game.winRate > 50 ? "#00ff41" : "#f59e0b" },
                { icon: TrendingUp, label: "K/D/A", value: game.kda.toFixed(2), color: game.color },
                { icon: Zap, label: "Toplam", value: `${game.hours}s`, color: "#a78bfa" },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="border border-white/5 bg-white/2 p-1.5 text-center" style={{ clipPath: clip(4) }}>
                  <Icon className="h-2.5 w-2.5 mx-auto mb-0.5" style={{ color }} />
                  <div className="text-[9px] font-black font-mono" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
                  <div className="text-[5px] font-mono text-white/15 uppercase">{label}</div>
                </div>
              ))}
            </div>

            {/* Win rate bar */}
            <div className="mt-2.5 h-1 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
              <motion.div className="h-full"
                initial={{ width: 0 }}
                animate={{ width: `${game.winRate}%` }}
                transition={{ delay: i * 0.08 + 0.3, duration: 0.6 }}
                style={{ background: `linear-gradient(90deg, ${game.color}50, ${game.color})` }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
