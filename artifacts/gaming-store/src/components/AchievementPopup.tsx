import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, X, Star, Zap } from "lucide-react";

interface Achievement {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: string;
  xp: number;
}

const ACHIEVEMENTS: Achievement[] = [
  { id: 1, title: "İlk Alışveriş!", description: "İlk siparişini verdın", icon: "🛒", color: "#00ff41", xp: 100 },
  { id: 2, title: "Fırsat Avcısı", description: "Flash satıştan ürün aldın", icon: "⚡", color: "#ff6b00", xp: 250 },
  { id: 3, title: "Sadakat Ustası", description: "5. alışverişini yaptın", icon: "🏆", color: "#f59e0b", xp: 500 },
  { id: 4, title: "Topluluk Üyesi", description: "İlk yorumunu yazdın", icon: "💬", color: "#00d4ff", xp: 150 },
];

export function AchievementPopup() {
  const [queue, setQueue] = useState<Achievement[]>([]);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (shown) return;
    const id = setTimeout(() => {
      setQueue([ACHIEVEMENTS[Math.floor(Math.random() * ACHIEVEMENTS.length)]]);
      setShown(true);
    }, 12000);
    return () => clearTimeout(id);
  }, [shown]);

  const dismiss = (achieveId: number) => {
    setQueue(q => q.filter(a => a.id !== achieveId));
  };

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-[260px]">
      <AnimatePresence>
        {queue.map(achievement => (
          <motion.div key={achievement.id}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="border bg-[#080808]/95 backdrop-blur-md shadow-2xl overflow-hidden"
            style={{
              borderColor: `${achievement.color}30`,
              clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))",
            }}>

            {/* Top accent */}
            <div className="h-0.5" style={{ background: `linear-gradient(90deg,${achievement.color},${achievement.color}40,transparent)` }} />

            {/* Particle shimmer */}
            <motion.div className="absolute inset-0 pointer-events-none"
              style={{ background: `radial-gradient(circle at 0% 50%, ${achievement.color}08, transparent 60%)` }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }} />

            <div className="p-3 relative">
              <div className="flex items-start gap-2.5">
                <motion.div className="text-2xl shrink-0"
                  animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.2, 1] }}
                  transition={{ delay: 0.3, duration: 0.6 }}>
                  {achievement.icon}
                </motion.div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-0.5">
                    <Trophy className="h-2.5 w-2.5" style={{ color: achievement.color }} />
                    <span className="text-[7px] font-black uppercase tracking-widest" style={{ color: achievement.color }}>
                      Başarım Kazanıldı!
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-white/80 leading-tight" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {achievement.title}
                  </div>
                  <div className="text-[7px] font-mono text-white/35 mt-0.5">{achievement.description}</div>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Star className="h-2 w-2 text-amber-400" />
                    <span className="text-[7px] font-black text-amber-400">+{achievement.xp} XP</span>
                    <Zap className="h-2 w-2 text-primary ml-1" />
                    <span className="text-[7px] font-mono text-primary/60">Seviye artışı yaklaşıyor!</span>
                  </div>
                </div>
                <button onClick={() => dismiss(achievement.id)} className="p-0.5 text-white/15 hover:text-white/50 transition-colors shrink-0">
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
