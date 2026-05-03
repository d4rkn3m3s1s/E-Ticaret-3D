import { motion } from "framer-motion";
import { Trophy, Star, Zap, Award, TrendingUp } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Stat { label: string; value: string; color: string }
interface Achievement { icon: typeof Trophy; label: string; color: string }

interface Props {
  username?: string;
  level?: number;
  xp?: number;
  xpToNext?: number;
  rank?: string;
  avatar?: string;
  stats?: Stat[];
  achievements?: Achievement[];
}

const FALLBACK_AVATAR = "https://api.dicebear.com/7.x/pixel-art/svg?seed=tekden";

export function GamingProfileCard({
  username = "Oyuncu#1337",
  level = 42,
  xp = 7850,
  xpToNext = 10000,
  rank = "PLATINUM",
  avatar = FALLBACK_AVATAR,
  stats = [
    { label: "Sipariş", value: "24", color: "#00ff41" },
    { label: "Puan", value: "4.820", color: "#fbbf24" },
    { label: "Favoriler", value: "38", color: "#ec4899" },
    { label: "İndirim", value: "₺2.3K", color: "#a78bfa" },
  ],
  achievements = [
    { icon: Trophy, label: "İlk Alım", color: "#fbbf24" },
    { icon: Star, label: "Değerli Müşteri", color: "#00c8ff" },
    { icon: Zap, label: "Hızlı Ödeme", color: "#00ff41" },
    { icon: Award, label: "Top Alıcı", color: "#a78bfa" },
    { icon: TrendingUp, label: "Sadık Üye", color: "#ec4899" },
  ],
}: Props) {
  const xpPct = Math.min(100, (xp / xpToNext) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-white/8 bg-[#080808] overflow-hidden"
      style={{ clipPath: clip(14) }}
    >
      {/* Top banner */}
      <div className="relative h-16 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "linear-gradient(#00ff41 1px,transparent 1px),linear-gradient(90deg,#00ff41 1px,transparent 1px)", backgroundSize: "20px 20px" }} />
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="absolute top-2 right-2 text-[7px] font-mono font-black text-primary/40 uppercase tracking-widest">{rank}</div>
      </div>

      {/* Avatar + Info */}
      <div className="px-4 pb-4">
        <div className="flex items-end gap-3 -mt-8 mb-3">
          <div className="w-14 h-14 border-2 border-primary/40 overflow-hidden shrink-0 bg-black"
            style={{ clipPath: clip(8) }}>
            <img src={avatar} alt={username} className="w-full h-full object-cover" />
          </div>
          <div className="pb-1">
            <div className="font-mono font-black text-base text-white/70">{username}</div>
            <div className="flex items-center gap-2">
              <div className="text-[8px] font-mono text-primary/60">SEVİYE {level}</div>
              <div className="text-[7px] font-mono text-white/15">·</div>
              <div className="text-[8px] font-mono text-white/25">{rank}</div>
            </div>
          </div>
        </div>

        {/* XP Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-[7px] font-mono mb-1">
            <span className="text-primary/50">{xp.toLocaleString()} XP</span>
            <span className="text-white/15">{xpToNext.toLocaleString()} XP gerekli</span>
          </div>
          <div className="h-1.5 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
            <motion.div className="h-full bg-gradient-to-r from-primary/60 to-primary"
              initial={{ width: 0 }}
              animate={{ width: `${xpPct}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }} />
          </div>
          <div className="text-[6px] font-mono text-white/10 mt-1">Sonraki seviye için {(xpToNext - xp).toLocaleString()} XP</div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {stats.map(s => (
            <div key={s.label} className="text-center p-2 border border-white/5 bg-white/1" style={{ clipPath: clip(5) }}>
              <div className="font-mono font-black text-sm" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[6px] font-mono text-white/15 uppercase tracking-wider mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Achievements */}
        <div>
          <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest mb-2">BAŞARIMLAR</div>
          <div className="flex gap-2">
            {achievements.map(a => (
              <motion.div key={a.label} whileHover={{ scale: 1.1 }}
                title={a.label}
                className="w-8 h-8 flex items-center justify-center border border-white/6 bg-white/2 cursor-help"
                style={{ clipPath: clip(5), background: `${a.color}08`, borderColor: `${a.color}20` }}>
                <a.icon className="h-4 w-4" style={{ color: a.color }} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
