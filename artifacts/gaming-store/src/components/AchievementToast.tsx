import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, X } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Achievement {
  id: string;
  title: string;
  description: string;
  color?: string;
  icon?: string;
}

interface Props {
  achievement: Achievement | null;
  onClose: () => void;
}

export function AchievementToast({ achievement, onClose }: Props) {
  const color = achievement?.color ?? "#fbbf24";

  useEffect(() => {
    if (!achievement) return;
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [achievement, onClose]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ opacity: 0, x: 80, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 80, scale: 0.9 }}
          className="fixed top-20 right-4 z-[60] w-72"
        >
          <div className="relative border p-4 bg-[#0d0d0d]/97 backdrop-blur-2xl overflow-hidden"
            style={{ clipPath: clip(12), borderColor: `${color}30`, boxShadow: `0 20px 60px rgba(0,0,0,0.95), 0 0 30px ${color}15` }}>
            {/* Top glow */}
            <div className="absolute top-0 left-0 right-0 h-px"
              style={{ background: `linear-gradient(90deg, transparent, ${color}60, transparent)` }} />
            {/* BG glow */}
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: `radial-gradient(ellipse at 100% 0, ${color}06, transparent 60%)` }} />

            <div className="relative flex items-start gap-3">
              <div className="w-10 h-10 flex items-center justify-center border shrink-0"
                style={{ clipPath: clip(6), borderColor: `${color}35`, background: `${color}12` }}>
                {achievement.icon
                  ? <span className="text-lg">{achievement.icon}</span>
                  : <Award className="h-5 w-5" style={{ color }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[7px] font-mono uppercase tracking-widest mb-0.5" style={{ color }}>
                  🏆 BAŞARIM KAZANILDI!
                </div>
                <div className="font-mono font-black text-sm text-white/70 leading-tight">{achievement.title}</div>
                <div className="text-[8px] font-mono text-white/25 mt-0.5">{achievement.description}</div>
              </div>
              <button onClick={onClose} className="text-white/15 hover:text-white/40 transition-colors shrink-0">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Progress bar */}
            <motion.div className="absolute bottom-0 left-0 h-0.5"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 5, ease: "linear" }}
              style={{ background: color }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
