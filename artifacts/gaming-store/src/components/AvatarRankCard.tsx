import { motion } from "framer-motion";
import { Crown, Shield, Star, Zap, Flame, Users } from "lucide-react";

interface AvatarRankCardProps {
  rank: number;
  username: string;
  level: number;
  xp: number;
  badge: string;
  color: string;
  orders: number;
  reviews: number;
  joinDate: string;
  avatar?: string;
}

export function AvatarRankCard({
  rank, username, level, xp, badge, color, orders, reviews, joinDate,
}: AvatarRankCardProps) {
  const RankIcon = rank === 1 ? Crown : rank === 2 ? Star : rank === 3 ? Flame : Shield;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -2 }}
      className="relative border border-white/8 bg-[#060606] overflow-hidden cursor-pointer group"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Background glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}10, transparent 70%)` }} />

      {/* Top accent */}
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg,transparent,${color},transparent)` }} />

      <div className="p-4">
        {/* Rank badge */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center justify-center w-8 h-8"
            style={{
              clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
              background: `linear-gradient(135deg, ${color}30, ${color}10)`,
              border: `1px solid ${color}40`,
            }}>
            <RankIcon className="h-3.5 w-3.5" style={{ color }} />
          </div>
          <div className="text-right">
            <div className="text-[7px] font-mono text-white/20 uppercase">Sıralama</div>
            <div className="text-2xl font-black" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>#{rank}</div>
          </div>
        </div>

        {/* Avatar placeholder + name */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative w-12 h-12 rounded-full flex items-center justify-center text-sm font-black border-2"
            style={{
              background: `${color}15`,
              borderColor: `${color}40`,
              color,
              fontFamily: "'Barlow Condensed',sans-serif",
            }}>
            {username.slice(0, 2).toUpperCase()}
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: color, border: "1px solid #060606" }}>
              <Zap className="h-2 w-2 text-black" />
            </div>
          </div>
          <div>
            <div className="font-black text-sm text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{username}</div>
            <div className="text-[8px] font-mono px-1.5 py-0.5 inline-block mt-0.5"
              style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
              {badge}
            </div>
          </div>
        </div>

        {/* XP bar */}
        <div className="mb-4 space-y-1">
          <div className="flex justify-between">
            <span className="text-[7px] font-mono text-white/30">LVL {level}</span>
            <span className="text-[7px] font-mono" style={{ color }}>{xp.toLocaleString("tr-TR")} XP</span>
          </div>
          <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
            <div className="h-full" style={{ width: `${(xp % 10000) / 100}%`, background: color }} />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-3">
          {[
            { icon: Users, label: "Sipariş", value: orders },
            { icon: Star, label: "Yorum", value: reviews },
            { icon: Zap, label: "Üye", value: joinDate },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="text-center">
              <Icon className="h-2.5 w-2.5 text-white/20 mx-auto mb-0.5" />
              <div className="text-[9px] font-black text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
              <div className="text-[6px] font-mono text-white/20 uppercase">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
