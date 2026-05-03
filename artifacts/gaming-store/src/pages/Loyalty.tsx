import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coins, Trophy, Zap, Star, Gift, History, ChevronRight, TrendingUp, Lock, Crown, Flame } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function fmt(n: number) { return n.toLocaleString("tr-TR"); }

const TIERS = [
  { name: "BRONZE", min: 0, max: 4999, color: "#b87333", icon: "🥉", perks: ["Her 100₺ = 1 puan", "%2 cashback", "Özel üye fiyatları"] },
  { name: "SILVER", min: 5000, max: 14999, color: "#c0c0c0", icon: "🥈", perks: ["Her 100₺ = 1.5 puan", "%3 cashback", "Öncelikli destek", "Ücretsiz kargo (3000₺+)"] },
  { name: "GOLD", min: 15000, max: 49999, color: "#f59e0b", icon: "🥇", perks: ["Her 100₺ = 2 puan", "%5 cashback", "Erken erişim kampanyaları", "Ücretsiz kargo (2000₺+)", "Özel doğum günü ödülü"] },
  { name: "ELITE", min: 50000, max: Infinity, color: "#00ff41", icon: "💎", perks: ["Her 100₺ = 3 puan", "%8 cashback", "VIP danışman hattı", "Ücretsiz kargo (tüm siparişler)", "Sınırlı ürünlere erken erişim", "Aylık sürpriz kutu"] },
];

const TRANSACTIONS = [
  { type: "earn", label: "RTX 4080 Super alışverişi", points: +320, date: "3 Mayıs 2026", amount: "32.000₺" },
  { type: "earn", label: "Samsung 990 Pro alışverişi", points: +55, date: "28 Nisan 2026", amount: "5.500₺" },
  { type: "redeem", label: "Kupon kullanıldı: FLASH200", points: -200, date: "20 Nisan 2026", amount: "-200₺" },
  { type: "earn", label: "Arkadaş daveti bonusu", points: +150, date: "15 Nisan 2026", amount: "" },
  { type: "earn", label: "Corsair DDR5 kit alışverişi", points: +75, date: "10 Nisan 2026", amount: "7.500₺" },
  { type: "redeem", label: "Doğum günü ödülü kullanıldı", points: -100, date: "5 Nisan 2026", amount: "-100₺" },
];

const REWARDS = [
  { name: "50₺ İndirim Kuponu", points: 500, category: "kupon", available: true },
  { name: "100₺ İndirim Kuponu", points: 1000, category: "kupon", available: true },
  { name: "Ücretsiz Kargo Kuponu", points: 250, category: "kargo", available: true },
  { name: "200₺ İndirim Kuponu", points: 2000, category: "kupon", available: true },
  { name: "%15 Flash İndirim", points: 3000, category: "indirim", available: true },
  { name: "Tekden Gaming Hoodie", points: 8000, category: "ürün", available: false },
  { name: "Mekanik Klavye Hediyesi", points: 15000, category: "ürün", available: false },
  { name: "Gaming Mouse Pad XL", points: 5000, category: "ürün", available: true },
];

function ProgressBar({ value, color, delay = 0 }: { value: number; color: string; delay?: number }) {
  return (
    <div className="h-2 bg-white/5 overflow-hidden" style={{ clipPath: clip(4) }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1.2, delay, ease: "easeOut" }}
        className="h-full"
        style={{ background: `linear-gradient(90deg, ${color}80, ${color})`, boxShadow: `0 0 8px ${color}60` }}
      />
    </div>
  );
}

export function Loyalty() {
  const myPoints = 3240;
  const currentTier = TIERS.find(t => myPoints >= t.min && myPoints <= t.max) ?? TIERS[0];
  const nextTier = TIERS[TIERS.indexOf(currentTier) + 1];
  const progress = nextTier ? ((myPoints - currentTier.min) / (nextTier.min - currentTier.min)) * 100 : 100;
  const [tab, setTab] = useState<"overview" | "rewards" | "history">("overview");
  const [redeemAnim, setRedeemAnim] = useState<number | null>(null);

  const handleRedeem = (i: number, pts: number) => {
    if (pts > myPoints) return;
    setRedeemAnim(i);
    setTimeout(() => setRedeemAnim(null), 1500);
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// PUAN SİSTEMİ</div>
        <h1 className="font-mono font-black text-4xl tracking-wider text-white mb-2">
          TEKDEN <span style={{ color: "#00ff41", textShadow: "0 0 24px rgba(0,255,65,0.4)" }}>PUAN</span>
        </h1>
        <p className="text-white/30 text-sm">Her alışverişinde puan kazan, ödül olarak kullan</p>
      </motion.div>

      {/* My points hero */}
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
        className="relative border mb-8 overflow-hidden"
        style={{ clipPath: clip(16), borderColor: `${currentTier.color}40`, background: "#0a0a0a" }}>
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 0% 50%,${currentTier.color}08,transparent 60%)` }} />
        <div className="absolute top-0 right-[16px] w-[16px] h-[16px] border-t-[2px] border-r-[2px]" style={{ borderColor: currentTier.color }} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 relative">
          {/* Points */}
          <div className="p-8 border-b md:border-b-0 md:border-r border-white/6 flex flex-col items-center justify-center text-center">
            <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-3">TOPLAM PUANINIZ</div>
            <div className="flex items-end gap-1 mb-2">
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-mono font-black text-5xl"
                style={{ color: currentTier.color, textShadow: `0 0 30px ${currentTier.color}60` }}>
                {fmt(myPoints)}
              </motion.span>
              <span className="font-mono text-lg text-white/30 mb-1.5">puan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-2xl">{currentTier.icon}</span>
              <span className="font-mono font-black text-sm" style={{ color: currentTier.color }}>{currentTier.name}</span>
            </div>
          </div>

          {/* Progress */}
          <div className="p-8 border-b md:border-b-0 md:border-r border-white/6 flex flex-col justify-center">
            <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-3">SONRAKI MERTEBEYİ AÇ</div>
            {nextTier ? (
              <>
                <ProgressBar value={progress} color={currentTier.color} delay={0.4} />
                <div className="flex justify-between mt-2">
                  <span className="text-[9px] font-mono" style={{ color: currentTier.color }}>{fmt(myPoints)}</span>
                  <span className="text-[9px] font-mono text-white/30">{nextTier.icon} {fmt(nextTier.min)}</span>
                </div>
                <div className="mt-3 text-[10px] text-white/40">
                  <span style={{ color: currentTier.color }}>{fmt(nextTier.min - myPoints)} puan</span> daha kazan → <span style={{ color: nextTier.color }}>{nextTier.name}</span> seviyesi
                </div>
              </>
            ) : (
              <div className="text-primary font-mono font-black">Maksimum seviyedesiniz! 💎</div>
            )}
          </div>

          {/* Quick stats */}
          <div className="p-8 grid grid-cols-2 gap-4">
            {[
              { label: "Bu Ay Kazanılan", val: "320", icon: TrendingUp, color: "#00ff41" },
              { label: "Kullanılan", val: "300", icon: Gift, color: "#f59e0b" },
              { label: "Cashback", val: "%2", icon: Coins, color: "#00aaff" },
              { label: "Davet Bonusu", val: "150", icon: Star, color: "#a78bfa" },
            ].map(({ label, val, icon: Icon, color }) => (
              <div key={label} className="text-center">
                <Icon className="h-3.5 w-3.5 mx-auto mb-1" style={{ color }} />
                <div className="font-mono font-black text-sm" style={{ color }}>{val}</div>
                <div className="text-[8px] font-mono text-white/20">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6">
        {(["overview", "rewards", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-2 text-[10px] font-mono font-black uppercase tracking-widest transition-all"
            style={{
              clipPath: clip(6),
              background: tab === t ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.03)",
              border: `1px solid ${tab === t ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`,
              color: tab === t ? "#00ff41" : "rgba(255,255,255,0.3)",
            }}>
            {t === "overview" ? "Genel Bakış" : t === "rewards" ? "Ödüller" : "Geçmiş"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === "overview" && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {/* Tier comparison */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {TIERS.map((tier, i) => (
                <div key={tier.name} className="p-4 border relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-default"
                  style={{
                    clipPath: clip(10),
                    borderColor: tier === currentTier ? `${tier.color}50` : `${tier.color}20`,
                    background: tier === currentTier ? `${tier.color}06` : "#0a0a0a",
                  }}>
                  {tier === currentTier && (
                    <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg,transparent,${tier.color},transparent)` }} />
                  )}
                  <div className="text-2xl mb-2">{tier.icon}</div>
                  <div className="font-mono font-black text-xs tracking-widest mb-1" style={{ color: tier.color }}>{tier.name}</div>
                  <div className="text-[8px] font-mono text-white/20 mb-3">{fmt(tier.min)}+ puan</div>
                  <div className="space-y-1">
                    {tier.perks.map(p => (
                      <div key={p} className={`flex items-center gap-1.5 text-[9px] ${i <= TIERS.indexOf(currentTier) ? "text-white/50" : "text-white/20"}`}>
                        <div className="w-1 h-1 rounded-full shrink-0" style={{ background: i <= TIERS.indexOf(currentTier) ? tier.color : "rgba(255,255,255,0.15)" }} />
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* How to earn */}
            <div className="border border-white/8 bg-[#0a0a0a] p-6" style={{ clipPath: clip(12) }}>
              <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-5">// PUAN KAZANMA YOLLARI</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Alışveriş", sub: "Her 100₺ = 1–3 puan (tier'a göre)", icon: "🛒", color: "#00ff41" },
                  { label: "Arkadaş Daveti", sub: "Başarılı davet başına 150 bonus puan", icon: "👥", color: "#00aaff" },
                  { label: "Yorum Yazmak", sub: "Ürün yorumu = 25 puan", icon: "⭐", color: "#f59e0b" },
                  { label: "Doğum Günü", sub: "Her yıl 200 bonus puan hediyesi", icon: "🎂", color: "#a78bfa" },
                  { label: "Sosyal Medya", sub: "Paylaşım başına 10 puan", icon: "📱", color: "#ec4899" },
                  { label: "Günlük Giriş", sub: "Her gün giriş = 5 puan streak bonusu", icon: "⚡", color: "#06b6d4" },
                ].map(({ label, sub, icon, color }) => (
                  <div key={label} className="flex items-start gap-3 p-3 border border-white/5 bg-black/30 hover:border-white/12 transition-colors"
                    style={{ clipPath: clip(6) }}>
                    <div className="text-xl shrink-0">{icon}</div>
                    <div>
                      <div className="text-xs font-bold text-white/70 mb-0.5">{label}</div>
                      <div className="text-[9px] text-white/30">{sub}</div>
                    </div>
                    <div className="ml-auto">
                      <div className="w-1 h-1 rounded-full" style={{ background: color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {tab === "rewards" && (
          <motion.div key="rewards" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {REWARDS.map((reward, i) => {
                const canAfford = myPoints >= reward.points;
                const isRedeeming = redeemAnim === i;
                return (
                  <motion.div key={reward.name} layout className="border bg-[#0a0a0a] p-4 flex items-center gap-4"
                    style={{ clipPath: clip(10), borderColor: canAfford ? "rgba(0,255,65,0.2)" : "rgba(255,255,255,0.06)" }}>
                    <div className="p-3 border shrink-0" style={{
                      clipPath: clip(6),
                      borderColor: canAfford ? "rgba(0,255,65,0.25)" : "rgba(255,255,255,0.08)",
                      background: canAfford ? "rgba(0,255,65,0.06)" : "transparent",
                    }}>
                      <Gift className="h-5 w-5" style={{ color: canAfford ? "#00ff41" : "rgba(255,255,255,0.2)" }} />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-sm text-white/80 mb-0.5">{reward.name}</div>
                      <div className="flex items-center gap-2">
                        <Coins className="h-3 w-3 text-amber-400" />
                        <span className="font-mono font-black text-sm text-amber-400">{fmt(reward.points)} puan</span>
                        {!canAfford && (
                          <span className="text-[8px] font-mono text-white/20">({fmt(reward.points - myPoints)} puan eksik)</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRedeem(i, reward.points)}
                      disabled={!canAfford || !reward.available}
                      className="px-3 py-2 text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                      style={{
                        clipPath: clip(5),
                        background: isRedeeming ? "rgba(0,255,65,0.2)" : canAfford && reward.available ? "rgba(0,255,65,0.1)" : "rgba(255,255,255,0.03)",
                        border: `1px solid ${canAfford && reward.available ? "rgba(0,255,65,0.35)" : "rgba(255,255,255,0.08)"}`,
                        color: canAfford && reward.available ? "#00ff41" : "rgba(255,255,255,0.2)",
                      }}>
                      {isRedeeming ? "✓ Alındı!" : !reward.available ? <Lock className="h-3 w-3" /> : "Kullan"}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {tab === "history" && (
          <motion.div key="history" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="border border-white/8 bg-[#0a0a0a] overflow-hidden" style={{ clipPath: clip(12) }}>
              {TRANSACTIONS.map((tx, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                  <div className={`w-8 h-8 flex items-center justify-center border shrink-0`}
                    style={{
                      clipPath: clip(4),
                      borderColor: tx.type === "earn" ? "rgba(0,255,65,0.3)" : "rgba(239,68,68,0.3)",
                      background: tx.type === "earn" ? "rgba(0,255,65,0.08)" : "rgba(239,68,68,0.08)",
                    }}>
                    {tx.type === "earn"
                      ? <TrendingUp className="h-3.5 w-3.5 text-primary" />
                      : <Gift className="h-3.5 w-3.5 text-secondary" />}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-bold text-white/70">{tx.label}</div>
                    <div className="text-[9px] font-mono text-white/25">{tx.date}{tx.amount && ` · ${tx.amount}`}</div>
                  </div>
                  <div className={`font-mono font-black text-sm ${tx.type === "earn" ? "text-primary" : "text-secondary"}`}>
                    {tx.points > 0 ? "+" : ""}{tx.points}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CTA */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-center mt-10">
        <Link href="/referral">
          <button className="px-8 py-3 font-black text-sm uppercase tracking-widest mr-3 transition-all"
            style={{ clipPath: clip(8), background: "rgba(0,255,65,0.08)", border: "1px solid rgba(0,255,65,0.3)", color: "#00ff41" }}>
            Arkadaşını Davet Et
          </button>
        </Link>
        <Link href="/products">
          <button className="px-8 py-3 font-black text-sm uppercase tracking-widest transition-all"
            style={{ clipPath: clip(8), background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>
            Alışverişe Başla
          </button>
        </Link>
      </motion.div>
    </div>
  );
}
