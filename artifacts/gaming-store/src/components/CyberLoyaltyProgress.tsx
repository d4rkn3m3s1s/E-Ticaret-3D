import { motion } from "framer-motion";
import { Crown, Zap, Star, Shield, Award } from "lucide-react";

interface LoyaltyTier {
  label: string;
  minSpend: number;
  color: string;
  icon: typeof Crown;
  perks: string[];
}

const TIERS: LoyaltyTier[] = [
  { label: "Bronz", minSpend: 0, color: "#a78bfa", icon: Shield, perks: ["Temel indirimler", "Ücretsiz kargo"] },
  { label: "Gümüş", minSpend: 5000, color: "#94a3b8", icon: Star, perks: ["x1.2 puan çarpanı", "Öncelikli destek"] },
  { label: "Altın", minSpend: 15000, color: "#f59e0b", icon: Award, perks: ["x1.5 puan çarpanı", "Flash erken erişim"] },
  { label: "Elmas", minSpend: 50000, color: "#00d4ff", icon: Zap, perks: ["x2.0 puan çarpanı", "Özel fiyatlar"] },
  { label: "Efsane", minSpend: 100000, color: "#ff6b00", icon: Crown, perks: ["x3.0 puan çarpanı", "VIP destek hattı"] },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface CyberLoyaltyProgressProps {
  currentSpend?: number;
  compact?: boolean;
}

export function CyberLoyaltyProgress({ currentSpend = 23500, compact = false }: CyberLoyaltyProgressProps) {
  const currentTierIdx = TIERS.reduce((acc, tier, i) => currentSpend >= tier.minSpend ? i : acc, 0);
  const nextTierIdx = Math.min(currentTierIdx + 1, TIERS.length - 1);
  const currentTier = TIERS[currentTierIdx];
  const nextTier = TIERS[nextTierIdx];
  const Icon = currentTier.icon;

  const pctToNext = currentTierIdx === TIERS.length - 1 ? 100
    : Math.min(100, ((currentSpend - currentTier.minSpend) / (nextTier.minSpend - currentTier.minSpend)) * 100);

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4" style={{ color: currentTier.color }} />
        <div className="flex-1">
          <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
            <motion.div className="h-full" animate={{ width: `${pctToNext}%` }} transition={{ duration: 0.8 }}
              style={{ background: currentTier.color }} />
          </div>
        </div>
        <span className="text-[7px] font-mono" style={{ color: currentTier.color }}>{currentTier.label}</span>
      </div>
    );
  }

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Crown className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Sadakat Programı</span>
      </div>

      {/* Current tier display */}
      <div className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 flex items-center justify-center border"
            style={{ clipPath: clip(6), borderColor: `${currentTier.color}40`, background: `${currentTier.color}12` }}>
            <Icon className="h-6 w-6" style={{ color: currentTier.color }} />
          </div>
          <div>
            <div className="text-[7px] font-mono text-white/20 uppercase">Mevcut Seviye</div>
            <div className="text-xl font-black" style={{ color: currentTier.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
              {currentTier.label}
            </div>
            <div className="text-[7px] font-mono text-white/25">{currentSpend.toLocaleString("tr-TR")} ₺ toplam harcama</div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-[7px] font-mono text-white/20">Avantajlarım</div>
            <div className="mt-0.5 space-y-0.5">
              {currentTier.perks.map(p => (
                <div key={p} className="text-[7px] font-mono" style={{ color: `${currentTier.color}80` }}>✓ {p}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Progress to next tier */}
        {currentTierIdx < TIERS.length - 1 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[7px] font-mono text-white/20">Sonraki: {nextTier.label}</span>
              <span className="text-[7px] font-mono text-white/20">
                {(nextTier.minSpend - currentSpend).toLocaleString("tr-TR")} ₺ kaldı
              </span>
            </div>
            <div className="h-2 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
              <motion.div className="h-full relative"
                initial={{ width: 0 }} animate={{ width: `${pctToNext}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
                style={{ background: `linear-gradient(90deg, ${currentTier.color}60, ${nextTier.color})`, boxShadow: `0 0 8px ${nextTier.color}30` }}>
                <div className="absolute inset-0 opacity-20" style={{ background: "repeating-linear-gradient(90deg,transparent,transparent 4px,rgba(0,0,0,0.2) 4px,rgba(0,0,0,0.2) 8px)" }} />
              </motion.div>
            </div>
          </div>
        )}

        {/* All tiers */}
        <div className="flex items-center gap-1">
          {TIERS.map((tier, i) => {
            const TierIcon = tier.icon;
            const isActive = i <= currentTierIdx;
            return (
              <div key={tier.label} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-7 h-7 flex items-center justify-center border transition-all"
                  style={{
                    clipPath: clip(4),
                    borderColor: isActive ? `${tier.color}50` : "rgba(255,255,255,0.06)",
                    background: isActive ? `${tier.color}12` : "transparent",
                  }}>
                  <TierIcon className="h-3 w-3" style={{ color: isActive ? tier.color : "rgba(255,255,255,0.15)" }} />
                </div>
                <span className="text-[5px] font-mono truncate w-full text-center"
                  style={{ color: isActive ? tier.color : "rgba(255,255,255,0.15)" }}>{tier.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
