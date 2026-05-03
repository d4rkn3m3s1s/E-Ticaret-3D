import { motion } from "framer-motion";
import { Shield, Zap, Star, Trophy, Target, Crown, Flame, Award } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const ACHIEVEMENTS = [
  { icon: Shield, title: "İlk Kalkan", desc: "İlk siparişini verdin", color: "#00ff41", rare: "COMMON" },
  { icon: Zap, title: "Hız Ustası", desc: "Aynı gün kargo fırsatı kullandın", color: "#00c8ff", rare: "UNCOMMON" },
  { icon: Star, title: "Eleştirmen", desc: "5 ürün değerlendirdi", color: "#fbbf24", rare: "RARE" },
  { icon: Trophy, title: "Şampiyon", desc: "Liderlik tablosuna girdi", color: "#a78bfa", rare: "EPIC" },
  { icon: Target, title: "Keskin Nişancı", desc: "Flash sale anında satın aldı", color: "#f97316", rare: "RARE" },
  { icon: Crown, title: "Tekden Elit", desc: "10 sipariş tamamladı", color: "#fbbf24", rare: "LEGENDARY" },
  { icon: Flame, title: "Ateşli Alışverişçi", desc: "HOT ürün satın aldı", color: "#ef4444", rare: "UNCOMMON" },
  { icon: Award, title: "Sadık Üye", desc: "1 yıllık üyelik", color: "#00ff41", rare: "COMMON" },
];

const RARE_COLORS: Record<string, string> = {
  COMMON: "#6b7280",
  UNCOMMON: "#00c8ff",
  RARE: "#a78bfa",
  EPIC: "#f59e0b",
  LEGENDARY: "#fbbf24",
};

export function GamingAchievements() {
  return (
    <section className="py-12 border-t border-white/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <div className="text-[8px] font-mono text-primary/40 uppercase tracking-[0.3em] mb-1">/// BAŞARIM SİSTEMİ</div>
          <h2 className="font-mono font-black text-2xl tracking-wider text-white">
            BAŞARIMLAR <span className="text-primary/60 text-lg">& ROZETLER</span>
          </h2>
          <p className="text-[10px] font-mono text-white/20 mt-2">Alışveriş yap, görev tamamla, rozet kazan</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {ACHIEVEMENTS.map((ach, i) => (
            <motion.div key={ach.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -3, scale: 1.03 }}
              className="flex flex-col items-center gap-2.5 p-4 border border-white/6 bg-[#0a0a0a] cursor-default group relative overflow-hidden"
              style={{ clipPath: clip(10) }}
            >
              {/* Glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                style={{ background: `radial-gradient(ellipse at 50% 0%,${ach.color}08,transparent 70%)` }} />
              <div className="absolute top-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: `linear-gradient(90deg,transparent,${ach.color}50,transparent)` }} />

              {/* Icon */}
              <div className="w-10 h-10 flex items-center justify-center border group-hover:scale-110 transition-transform"
                style={{ clipPath: clip(5), borderColor: `${ach.color}30`, background: `${ach.color}10` }}>
                <ach.icon className="h-5 w-5" style={{ color: ach.color }} />
              </div>

              {/* Rarity */}
              <div className="text-[6px] font-mono font-black uppercase tracking-wider px-1.5 py-0.5 border"
                style={{ clipPath: clip(3), borderColor: `${RARE_COLORS[ach.rare]}30`, background: `${RARE_COLORS[ach.rare]}10`, color: RARE_COLORS[ach.rare] }}>
                {ach.rare}
              </div>

              <div className="text-center">
                <div className="text-[9px] font-black text-white/50 group-hover:text-white/70 transition-colors">{ach.title}</div>
                <div className="text-[7px] font-mono text-white/15 mt-0.5 leading-tight">{ach.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-6">
          <div className="text-[8px] font-mono text-white/15 uppercase tracking-wider">
            Tüm rozetleri kazanmak için alışveriş yapmaya başla
          </div>
        </div>
      </div>
    </section>
  );
}
