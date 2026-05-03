import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Trophy, Zap, Star, Gift, ChevronDown, Check } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const CHALLENGES = [
  { id: 1, icon: Target, title: "İlk Alışveriş", desc: "Tekden Gaming'den ilk ürününü satın al", xp: 150, points: 50, done: false, color: "#00ff41" },
  { id: 2, icon: Star, title: "Yorum Bırak", desc: "Satın aldığın bir ürünü değerlendir", xp: 75, points: 25, done: false, color: "#fbbf24" },
  { id: 3, icon: Zap, title: "Flash Sale Avcısı", desc: "Flash fırsatlardan bir ürün al", xp: 200, points: 75, done: false, color: "#f59e0b" },
  { id: 4, icon: Gift, title: "Arkadaşını Davet Et", desc: "Referral linkinle bir arkadaşını getir", xp: 500, points: 200, done: false, color: "#a78bfa" },
  { id: 5, icon: Trophy, title: "Koleksiyon Tamamla", desc: "Aynı kategoriden 3 ürün al", xp: 300, points: 100, done: false, color: "#00c8ff" },
];

const WEEKLY = [
  { title: "Günlük Giriş", current: 5, total: 7, xp: 100, color: "#00ff41" },
  { title: "Ürün İnceleme", current: 12, total: 20, xp: 50, color: "#a78bfa" },
  { title: "Sepet Değeri", current: 8400, total: 10000, xp: 250, color: "#fbbf24", currency: true },
];

export function GamingChallenges() {
  const [open, setOpen] = useState(true);
  const [completed, setCompleted] = useState<number[]>([]);
  const [claimedXp, setClaimedXp] = useState<number[]>([]);
  const [totalXp, setTotalXp] = useState(() => {
    try { return parseInt(localStorage.getItem("tg_xp") ?? "0"); } catch { return 0; }
  });

  const claim = (id: number, xp: number) => {
    if (claimedXp.includes(id)) return;
    const newXp = totalXp + xp;
    setTotalXp(newXp);
    setClaimedXp(prev => [...prev, id]);
    try { localStorage.setItem("tg_xp", String(newXp)); } catch { }
  };

  const toggle = (id: number) => {
    setCompleted(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const level = Math.floor(totalXp / 500) + 1;
  const progress = (totalXp % 500) / 500 * 100;

  return (
    <div className="border border-white/8 bg-[#0a0a0a] overflow-hidden" style={{ clipPath: clip(14) }}>
      {/* Header */}
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/2 transition-colors text-left border-b border-white/6">
        <div className="w-8 h-8 flex items-center justify-center border border-primary/30 bg-primary/8"
          style={{ clipPath: clip(5) }}>
          <Target className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-white/80">GÖREVLER & BAŞARIMLAR</span>
            <span className="text-[8px] font-mono px-1.5 py-0.5 border border-primary/30 bg-primary/8 text-primary"
              style={{ clipPath: clip(3) }}>
              SEVİYE {level}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1 bg-white/5 relative overflow-hidden" style={{ clipPath: clip(1) }}>
              <motion.div className="h-full bg-primary" style={{ width: `${progress}%` }}
                initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, delay: 0.3 }} />
            </div>
            <span className="text-[8px] font-mono text-primary/50">{totalXp % 500}/500 XP</span>
          </div>
        </div>
        <ChevronDown className={`h-4 w-4 text-white/20 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
            transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="p-4 space-y-5">

              {/* Weekly progress bars */}
              <div>
                <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider mb-2.5">HAFTALIK HEDEFLER</div>
                <div className="space-y-2">
                  {WEEKLY.map(w => {
                    const pct = Math.min(100, (w.current / w.total) * 100);
                    return (
                      <div key={w.title} className="flex items-center gap-3">
                        <div className="text-[9px] font-mono text-white/30 w-24 shrink-0">{w.title}</div>
                        <div className="flex-1 h-1.5 bg-white/5 relative overflow-hidden" style={{ clipPath: clip(1) }}>
                          <motion.div className="h-full" style={{ background: w.color, width: `${pct}%` }}
                            initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2 }} />
                        </div>
                        <div className="text-[8px] font-mono shrink-0" style={{ color: w.color }}>
                          {w.currency ? `${(w.current / 1000).toFixed(1)}k/${(w.total / 1000).toFixed(0)}k₺` : `${w.current}/${w.total}`}
                        </div>
                        <div className="text-[7px] font-mono text-white/15 shrink-0">+{w.xp}XP</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Challenges */}
              <div>
                <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider mb-2.5">ANA GÖREVLER</div>
                <div className="space-y-2">
                  {CHALLENGES.map(ch => {
                    const done = completed.includes(ch.id);
                    const claimed = claimedXp.includes(ch.id);
                    return (
                      <div key={ch.id}
                        className="flex items-center gap-3 p-2.5 border border-white/5 bg-white/1 hover:border-white/10 transition-all"
                        style={{ clipPath: clip(6) }}>
                        <div className="w-7 h-7 flex items-center justify-center border shrink-0"
                          style={{ clipPath: clip(4), borderColor: `${ch.color}30`, background: `${ch.color}08` }}>
                          <ch.icon className="h-3 w-3" style={{ color: ch.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] font-black text-white/70">{ch.title}</div>
                          <div className="text-[8px] font-mono text-white/25 truncate">{ch.desc}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[8px] font-mono" style={{ color: ch.color }}>+{ch.xp}XP</span>
                          <button onClick={() => done && !claimed ? claim(ch.id, ch.xp) : toggle(ch.id)}
                            className="w-6 h-6 flex items-center justify-center border transition-all"
                            style={{
                              clipPath: clip(3),
                              borderColor: done ? `${ch.color}60` : "rgba(255,255,255,0.1)",
                              background: done ? `${ch.color}15` : "transparent",
                            }}>
                            {claimed ? <Check className="h-3 w-3 text-primary" /> : done
                              ? <div className="w-2 h-2 rounded-full" style={{ background: ch.color }} />
                              : <div className="w-2 h-2 rounded-full border border-white/15" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Total XP display */}
              <div className="flex items-center justify-between p-3 border border-primary/15 bg-primary/3"
                style={{ clipPath: clip(8) }}>
                <span className="text-[9px] font-mono text-white/30">Toplam XP</span>
                <span className="font-mono font-black text-lg text-primary">{totalXp.toLocaleString("tr-TR")} XP</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
