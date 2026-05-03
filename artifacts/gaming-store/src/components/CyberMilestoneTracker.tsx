import { motion } from "framer-motion";
import { Target, CheckCircle, Lock, Zap } from "lucide-react";

interface Milestone {
  id: number;
  label: string;
  desc: string;
  target: number;
  current: number;
  unit: string;
  reward: string;
  color: string;
  completed: boolean;
}

const MILESTONES: Milestone[] = [
  { id: 1, label: "İlk Alım", desc: "İlk siparişini ver", target: 1, current: 1, unit: "sipariş", reward: "200 TP", color: "#00ff41", completed: true },
  { id: 2, label: "Sadık Alıcı", desc: "5 sipariş tamamla", target: 5, current: 4, unit: "sipariş", reward: "500 TP + Rozet", color: "#00d4ff", completed: false },
  { id: 3, label: "Büyük Bütçe", desc: "10.000 ₺ harca", target: 10000, current: 23500, unit: "₺", reward: "1.000 TP + %5 Kupon", color: "#f59e0b", completed: true },
  { id: 4, label: "Topluluk Yıldızı", desc: "10 yorum yaz", target: 10, current: 3, unit: "yorum", reward: "300 TP + Rozet", color: "#a78bfa", completed: false },
  { id: 5, label: "Platform Efsanesi", desc: "100.000 ₺ harca", target: 100000, current: 23500, unit: "₺", reward: "VIP Üyelik", color: "#ff6b00", completed: false },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberMilestoneTracker() {
  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Target className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Başarım Kilometre Taşları</span>
        <span className="ml-auto text-[7px] font-mono text-white/20">
          {MILESTONES.filter(m => m.completed).length}/{MILESTONES.length} tamamlandı
        </span>
      </div>

      <div className="p-4 space-y-3">
        {MILESTONES.map((m, i) => {
          const pct = Math.min(100, (m.current / m.target) * 100);
          return (
            <motion.div key={m.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="border border-white/6 p-3"
              style={{ clipPath: clip(8), background: m.completed ? `${m.color}06` : "transparent", borderColor: m.completed ? `${m.color}25` : "rgba(255,255,255,0.06)" }}>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 flex items-center justify-center border shrink-0"
                  style={{ clipPath: clip(5), borderColor: m.completed ? `${m.color}50` : "rgba(255,255,255,0.08)", background: m.completed ? `${m.color}12` : "transparent" }}>
                  {m.completed
                    ? <CheckCircle className="h-4 w-4" style={{ color: m.color }} />
                    : pct > 0 ? <Zap className="h-4 w-4" style={{ color: m.color, opacity: 0.5 }} />
                    : <Lock className="h-4 w-4 text-white/15" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[9px] font-black" style={{ color: m.completed ? m.color : "rgba(255,255,255,0.65)", fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {m.label}
                    </span>
                    {m.completed && <span className="text-[5px] font-black border border-current px-1 py-px" style={{ color: m.color }}>TAMAMLANDI</span>}
                  </div>
                  <div className="text-[7px] font-mono text-white/25 mb-2">{m.desc}</div>

                  {!m.completed && (
                    <>
                      <div className="h-1.5 bg-white/4 overflow-hidden mb-1" style={{ clipPath: clip(2) }}>
                        <motion.div className="h-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ delay: i * 0.07 + 0.3, duration: 0.7 }}
                          style={{ background: `linear-gradient(90deg, ${m.color}50, ${m.color})` }} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[6px] font-mono text-white/20">
                          {m.current.toLocaleString("tr-TR")}/{m.target.toLocaleString("tr-TR")} {m.unit}
                        </span>
                        <span className="text-[6px] font-mono" style={{ color: m.color }}>{Math.round(pct)}%</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[6px] font-mono text-white/15 mb-0.5">Ödül</div>
                  <div className="text-[7px] font-black" style={{ color: m.color, fontFamily: "'Barlow Condensed',sans-serif" }}>{m.reward}</div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
