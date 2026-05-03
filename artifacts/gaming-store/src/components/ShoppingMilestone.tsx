import { motion } from "framer-motion";
import { Gift, Star, Crown, Zap, ShieldCheck, Lock } from "lucide-react";

interface Milestone {
  amount: number;
  label: string;
  reward: string;
  icon: typeof Gift;
  color: string;
}

interface ShoppingMilestoneProps {
  currentSpend?: number;
  currency?: string;
}

const MILESTONES: Milestone[] = [
  { amount: 500, label: "Bronz", reward: "Ücretsiz kargo", icon: ShieldCheck, color: "#b87333" },
  { amount: 1500, label: "Gümüş", reward: "+%5 XP bonus", icon: Star, color: "#c0c0c0" },
  { amount: 3000, label: "Altın", reward: "₺50 hediye çeki", icon: Gift, color: "#f59e0b" },
  { amount: 7500, label: "Platin", reward: "Öncelikli destek", icon: Zap, color: "#00d4ff" },
  { amount: 15000, label: "Elmas", reward: "%10 özel indirim", icon: Crown, color: "#a78bfa" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function ShoppingMilestone({ currentSpend = 2350, currency = "₺" }: ShoppingMilestoneProps) {
  const currentMilestoneIdx = MILESTONES.findIndex(m => currentSpend < m.amount);
  const nextMilestone = MILESTONES[currentMilestoneIdx];
  const prevMilestone = MILESTONES[currentMilestoneIdx - 1];
  const progress = nextMilestone
    ? ((currentSpend - (prevMilestone?.amount ?? 0)) / (nextMilestone.amount - (prevMilestone?.amount ?? 0))) * 100
    : 100;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(10) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Crown className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Alışveriş Kilometre Taşları
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Current status */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[7px] font-mono text-white/25 uppercase">Toplam Harcaman</div>
            <div className="text-2xl font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
              {currency}{currentSpend.toLocaleString("tr-TR")}
            </div>
          </div>
          {nextMilestone && (
            <div className="text-right">
              <div className="text-[7px] font-mono text-white/25 uppercase">Sonraki ödüle</div>
              <div className="text-sm font-black text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                {currency}{(nextMilestone.amount - currentSpend).toLocaleString("tr-TR")} kaldı
              </div>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="relative">
          <div className="h-2 bg-white/5 overflow-hidden" style={{ clipPath: clip(3) }}>
            <motion.div className="h-full relative overflow-hidden"
              style={{ background: "linear-gradient(90deg,#00ff41,#00d4ff)" }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, progress)}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}>
              <div className="absolute inset-0 opacity-40"
                style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.5),transparent)", animation: "shimmer 2s infinite" }} />
            </motion.div>
          </div>
          {/* Milestone markers */}
          {MILESTONES.map((m, i) => {
            const maxAmount = MILESTONES[MILESTONES.length - 1].amount;
            const pct = (m.amount / maxAmount) * 100;
            const reached = currentSpend >= m.amount;
            return (
              <div key={m.label} className="absolute top-3 -translate-x-1/2" style={{ left: `${pct}%` }}>
                <div className="w-1 h-1 rounded-full" style={{ background: reached ? m.color : "rgba(255,255,255,0.2)" }} />
              </div>
            );
          })}
        </div>

        {/* Milestone list */}
        <div className="space-y-2">
          {MILESTONES.map((m, i) => {
            const Icon = m.icon;
            const reached = currentSpend >= m.amount;
            const isCurrent = i === currentMilestoneIdx;
            return (
              <motion.div key={m.label}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className={`flex items-center gap-3 p-2 border transition-all ${isCurrent ? "border-primary/30 bg-primary/5" : reached ? "border-white/5 bg-white/2" : "border-white/4 opacity-40"}`}
                style={{ clipPath: clip(5) }}>
                <div className="w-7 h-7 flex items-center justify-center shrink-0"
                  style={{
                    clipPath: clip(4),
                    background: reached ? `${m.color}20` : "rgba(255,255,255,0.04)",
                    border: `1px solid ${reached ? m.color + "40" : "rgba(255,255,255,0.08)"}`,
                  }}>
                  {reached ? (
                    <Icon className="h-3 w-3" style={{ color: m.color }} />
                  ) : (
                    <Lock className="h-3 w-3 text-white/20" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-black" style={{ color: reached ? m.color : "rgba(255,255,255,0.4)", fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {m.label}
                    </span>
                    <span className="text-[7px] font-mono text-white/20">{currency}{m.amount.toLocaleString("tr-TR")}</span>
                    {isCurrent && <span className="text-[6px] font-mono px-1 py-0.5 border border-primary/30 bg-primary/10 text-primary uppercase">Hedef</span>}
                  </div>
                  <div className="text-[8px] font-mono text-white/30">{m.reward}</div>
                </div>
                {reached && <div className="text-primary text-[8px] font-black">✓</div>}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
