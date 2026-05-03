import { motion } from "framer-motion";
import { Trophy, Shield, Zap, Star, Flame, Target, Award, Crown } from "lucide-react";

interface Badge {
  id: string;
  label: string;
  desc: string;
  icon: typeof Trophy;
  color: string;
  earned: boolean;
  rarity: "common" | "rare" | "epic" | "legendary";
}

const BADGES: Badge[] = [
  { id: "first-buy", label: "İlk Alım", desc: "İlk siparişini verdin", icon: Trophy, color: "#00ff41", earned: true, rarity: "common" },
  { id: "loyal", label: "Sadık Müşteri", desc: "5 sipariş tamamlandı", icon: Shield, color: "#00d4ff", earned: true, rarity: "rare" },
  { id: "speedster", label: "Hızlı Satın Alıcı", desc: "Flash satıştan alım yaptın", icon: Zap, color: "#ff6b00", earned: true, rarity: "rare" },
  { id: "reviewer", label: "Eleştirmen", desc: "10 yorum yazdın", icon: Star, color: "#f59e0b", earned: false, rarity: "common" },
  { id: "whale", label: "Büyük Balık", desc: "100K₺+ toplam harcama", icon: Crown, color: "#a78bfa", earned: false, rarity: "legendary" },
  { id: "hotshot", label: "Ateşli Alıcı", desc: "Haftanın en çok satın alan", icon: Flame, color: "#ef4444", earned: true, rarity: "epic" },
  { id: "sniper", label: "Fiyat Keskin", desc: "En düşük fiyattan alım yaptın", icon: Target, color: "#00ff41", earned: false, rarity: "epic" },
  { id: "veteran", label: "Veteran", desc: "1 yılı aşkın üyelik", icon: Award, color: "#f59e0b", earned: true, rarity: "rare" },
];

const RARITY_COLORS = { common: "#6b7280", rare: "#00d4ff", epic: "#a78bfa", legendary: "#f59e0b" };
const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberBadgeCollection() {
  const earned = BADGES.filter(b => b.earned).length;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Award className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Rozetlerim</span>
        </div>
        <span className="text-[8px] font-mono text-white/20">{earned}/{BADGES.length} kazanıldı</span>
      </div>

      <div className="p-4">
        {/* Progress */}
        <div className="mb-4">
          <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
            <motion.div className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${(earned / BADGES.length) * 100}%` }}
              transition={{ duration: 0.8, delay: 0.2 }} />
          </div>
          <div className="text-[6px] font-mono text-white/15 mt-0.5 text-right">{Math.round((earned / BADGES.length) * 100)}% tamamlandı</div>
        </div>

        {/* Badges grid */}
        <div className="grid grid-cols-4 gap-2">
          {BADGES.map((badge, i) => {
            const Icon = badge.icon;
            const rarityColor = RARITY_COLORS[badge.rarity];
            return (
              <motion.div key={badge.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col items-center gap-1.5 p-2 border group relative cursor-pointer"
                style={{
                  clipPath: clip(5),
                  borderColor: badge.earned ? `${rarityColor}30` : "rgba(255,255,255,0.04)",
                  background: badge.earned ? `${rarityColor}06` : "transparent",
                  opacity: badge.earned ? 1 : 0.35,
                }}>

                <div className="w-8 h-8 flex items-center justify-center border relative"
                  style={{
                    clipPath: clip(4),
                    borderColor: badge.earned ? `${badge.color}40` : "rgba(255,255,255,0.06)",
                    background: badge.earned ? `${badge.color}12` : "transparent",
                  }}>
                  <Icon className="h-4 w-4" style={{ color: badge.earned ? badge.color : "rgba(255,255,255,0.15)" }} />
                  {badge.earned && badge.rarity !== "common" && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
                      style={{ background: rarityColor, boxShadow: `0 0 4px ${rarityColor}` }} />
                  )}
                </div>

                <div className="text-center">
                  <div className="text-[6px] font-bold text-white/40 leading-tight truncate max-w-full"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{badge.label}</div>
                  {badge.earned && (
                    <div className="text-[5px] font-mono uppercase mt-0.5" style={{ color: rarityColor }}>{badge.rarity}</div>
                  )}
                </div>

                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 w-28">
                  <div className="border border-white/10 bg-[#080808]/95 px-2 py-1.5 text-center"
                    style={{ clipPath: clip(4) }}>
                    <div className="text-[8px] font-bold text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{badge.label}</div>
                    <div className="text-[6px] font-mono text-white/30 mt-0.5">{badge.desc}</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
