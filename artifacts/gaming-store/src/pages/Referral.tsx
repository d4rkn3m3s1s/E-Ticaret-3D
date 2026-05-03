import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Copy, Check, Users, Zap, Star, Share2, ChevronRight, Trophy, Coins } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const REFERRAL_CODE = "TEKDEN-" + Math.random().toString(36).substring(2, 8).toUpperCase();

const TIERS = [
  { min: 0, max: 2, label: "Starter", color: "#b87333", icon: "🥉", reward: "100₺", bonus: "Arkadaş başına 100₺ indirim kuponu" },
  { min: 3, max: 9, label: "Pro", color: "#c0c0c0", icon: "🥈", reward: "200₺", bonus: "Arkadaş başına 200₺ + %5 extra" },
  { min: 10, max: 24, label: "Elite", color: "#f59e0b", icon: "🥇", reward: "350₺", bonus: "Arkadaş başına 350₺ + %10 extra" },
  { min: 25, max: 999, label: "Legend", color: "#00ff41", icon: "💎", reward: "500₺", bonus: "Arkadaş başına 500₺ + VIP statüsü" },
];

const FAKE_REFERRALS = [
  { name: "Mert K.", date: "2 gün önce", reward: "200₺", status: "tamamlandı" },
  { name: "Elif A.", date: "5 gün önce", reward: "200₺", status: "tamamlandı" },
  { name: "Can D.", date: "1 hafta önce", reward: "200₺", status: "bekliyor" },
  { name: "Zeynep Y.", date: "2 hafta önce", reward: "200₺", status: "tamamlandı" },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Kodunu Paylaş", desc: "Kişisel davet kodunu arkadaşlarına gönder. Sosyal medyadan veya direkt link ile paylaş.", icon: Share2, color: "#00ff41" },
  { step: "02", title: "Arkadaşın Alışveriş Yapsın", desc: "Arkadaşın kodunu kullanarak ilk alışverişini tamamlasın. Minimum sipariş: 1.000₺", icon: Users, color: "#00aaff" },
  { step: "03", title: "İkiniz de Kazan!", desc: "Arkadaşın %10 indirim, sen ise tier'ına göre 100₺–500₺ arası kazanırsın.", icon: Gift, color: "#f59e0b" },
];

export function Referral() {
  const [copied, setCopied] = useState(false);
  const [referralCount] = useState(4);
  const { toast } = useToast();
  const currentTier = TIERS.find(t => referralCount >= t.min && referralCount <= t.max) ?? TIERS[0];
  const nextTier = TIERS[TIERS.indexOf(currentTier) + 1];
  const referralLink = `https://tekden.com.tr?ref=${REFERRAL_CODE}`;
  const progress = nextTier ? ((referralCount - currentTier.min) / (nextTier.min - currentTier.min)) * 100 : 100;

  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Kopyalandı!", description: "Davet kodu panoya kopyalandı." });
    });
  };

  const share = () => {
    if (navigator.share) {
      navigator.share({ title: "Tekden Gaming'e katıl!", text: `${REFERRAL_CODE} koduyla kayıt ol, %10 indirim kazan!`, url: referralLink });
    } else copy(referralLink);
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// DAVET PROGRAMI</div>
        <h1 className="font-mono font-black text-4xl md:text-5xl tracking-wider text-white mb-3">
          ARKADAŞINI <span style={{ color: "#00ff41", textShadow: "0 0 30px rgba(0,255,65,0.4)" }}>DAVET ET</span>
        </h1>
        <p className="text-white/40 text-sm max-w-xl mx-auto">
          Her arkadaşın 100–500₺ kazan. Arkadaşın %10 indirim alsın. Kazan-kazan programı.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {/* Referral code card */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 border border-primary/20 bg-[#0a0a0a] relative overflow-hidden p-6"
          style={{ clipPath: clip(16) }}>
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 0% 0%,rgba(0,255,65,0.06),transparent 60%)" }} />
          <div className="absolute top-0 right-[16px] w-[16px] h-[16px] border-t-[2px] border-r-[2px] border-primary/50" />

          <div className="relative">
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest mb-4">// KİŞİSEL DAVET KODUN</div>

            {/* Code display */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 flex items-center justify-center py-4 border border-primary/30 bg-black/60"
                style={{ clipPath: clip(8) }}>
                <span className="font-mono font-black text-2xl text-primary tracking-[0.3em]" style={{ textShadow: "0 0 20px rgba(0,255,65,0.4)" }}>
                  {REFERRAL_CODE}
                </span>
              </div>
              <button onClick={() => copy(REFERRAL_CODE)}
                className="p-3 border transition-all"
                style={{
                  clipPath: clip(6),
                  borderColor: copied ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.12)",
                  background: copied ? "rgba(0,255,65,0.08)" : "transparent",
                  color: copied ? "#00ff41" : "rgba(255,255,255,0.3)",
                }}>
                {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
              </button>
            </div>

            {/* Link share */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex-1 text-[10px] font-mono text-white/20 truncate border border-white/8 px-3 py-2 bg-black/40"
                style={{ clipPath: clip(5) }}>
                {referralLink}
              </div>
              <button onClick={share}
                className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase tracking-widest transition-all"
                style={{ clipPath: clip(5), background: "rgba(0,255,65,0.1)", border: "1px solid rgba(0,255,65,0.3)", color: "#00ff41" }}>
                <Share2 className="h-3.5 w-3.5" /> Paylaş
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Davet Edilen", val: referralCount, icon: Users, color: "#00aaff" },
                { label: "Tamamlanan", val: 3, icon: Check, color: "#00ff41" },
                { label: "Kazanılan", val: "600₺", icon: Coins, color: "#f59e0b" },
              ].map(({ label, val, icon: Icon, color }) => (
                <div key={label} className="text-center border border-white/8 py-3 px-2 bg-black/40" style={{ clipPath: clip(6) }}>
                  <Icon className="h-4 w-4 mx-auto mb-1.5" style={{ color }} />
                  <div className="font-mono font-black text-lg" style={{ color }}>{val}</div>
                  <div className="text-[8px] font-mono text-white/25 uppercase tracking-wider">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Tier card */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
          className="border bg-[#0a0a0a] p-5"
          style={{ clipPath: clip(12), borderColor: `${currentTier.color}30` }}>
          <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-4">// MERTEBENİZ</div>

          <div className="text-center mb-5">
            <div className="text-5xl mb-2">{currentTier.icon}</div>
            <div className="font-mono font-black text-xl tracking-widest mb-0.5" style={{ color: currentTier.color }}>
              {currentTier.label}
            </div>
            <div className="text-[9px] font-mono text-white/30">{referralCount} başarılı davet</div>
          </div>

          <div className="text-center mb-5 p-3 border bg-black/50" style={{ clipPath: clip(6), borderColor: `${currentTier.color}25` }}>
            <div className="text-[8px] font-mono text-white/30 uppercase mb-1">Davet Başına Ödül</div>
            <div className="font-mono font-black text-2xl" style={{ color: currentTier.color }}>{currentTier.reward}</div>
          </div>

          {nextTier && (
            <div>
              <div className="flex justify-between text-[8px] font-mono text-white/25 mb-1.5">
                <span>{referralCount}</span>
                <span className="text-white/40">→ {nextTier.label} için {nextTier.min}</span>
              </div>
              <div className="h-1.5 bg-white/5 overflow-hidden" style={{ clipPath: clip(3) }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                  className="h-full"
                  style={{ background: `linear-gradient(90deg, ${currentTier.color}, ${nextTier.color})` }}
                />
              </div>
              <div className="text-[8px] font-mono text-white/20 mt-1.5 text-right">
                {nextTier.min - referralCount} davet kaldı
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* How it works */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="mb-10">
        <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest text-center mb-6">// NASIL ÇALIŞIR?</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map(({ step, title, desc, icon: Icon, color }, i) => (
            <div key={step} className="relative p-5 border border-white/8 bg-[#0a0a0a] group hover:border-white/15 transition-all"
              style={{ clipPath: clip(10) }}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: `radial-gradient(ellipse at 0% 0%,${color}08,transparent 60%)` }} />
              <div className="font-mono font-black text-4xl mb-3 opacity-10">{step}</div>
              <div className="flex items-center gap-2 mb-2">
                <Icon className="h-4 w-4" style={{ color }} />
                <div className="font-black text-sm text-white">{title}</div>
              </div>
              <p className="text-[10px] text-white/35 leading-relaxed">{desc}</p>
              {i < 2 && (
                <ChevronRight className="absolute -right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-white/10 hidden md:block" />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tier rewards */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mb-10">
        <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest text-center mb-6">// ÖDÜL MERTEBELERİ</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TIERS.map((tier) => (
            <div key={tier.label}
              className="p-4 border text-center relative overflow-hidden transition-all"
              style={{
                clipPath: clip(10),
                borderColor: tier === currentTier ? `${tier.color}60` : `${tier.color}20`,
                background: tier === currentTier ? `${tier.color}08` : "#0a0a0a",
                boxShadow: tier === currentTier ? `0 0 20px ${tier.color}15` : "none",
              }}>
              {tier === currentTier && (
                <div className="absolute top-2 right-2 text-[7px] font-mono font-black px-1.5 py-0.5 border"
                  style={{ color: tier.color, borderColor: `${tier.color}40`, background: `${tier.color}15` }}>
                  MEVCUT
                </div>
              )}
              <div className="text-3xl mb-2">{tier.icon}</div>
              <div className="font-mono font-black text-sm tracking-widest mb-1" style={{ color: tier.color }}>{tier.label}</div>
              <div className="text-[8px] font-mono text-white/25 mb-3">{tier.min === 0 ? "0" : tier.min}–{tier.max === 999 ? "∞" : tier.max} davet</div>
              <div className="font-mono font-black text-xl mb-1" style={{ color: tier.color }}>{tier.reward}</div>
              <div className="text-[8px] text-white/30 leading-tight">{tier.bonus}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Recent referrals */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-4">// SON DAVETLERİNİZ</div>
        <div className="border border-white/8 bg-[#0a0a0a] overflow-hidden" style={{ clipPath: clip(12) }}>
          {FAKE_REFERRALS.map((r, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3 border-b border-white/5 last:border-0">
              <div className="w-8 h-8 flex items-center justify-center border border-primary/20 bg-primary/8 font-mono font-black text-xs text-primary"
                style={{ clipPath: clip(4) }}>
                {r.name[0]}
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold text-white/70">{r.name}</div>
                <div className="text-[9px] font-mono text-white/25">{r.date}</div>
              </div>
              <div className="font-mono font-black text-sm text-primary">{r.reward}</div>
              <div className={`text-[8px] font-mono font-black px-2 py-1 border ${r.status === "tamamlandı" ? "text-primary border-primary/30 bg-primary/8" : "text-amber-400 border-amber-400/30 bg-amber-400/8"}`}
                style={{ clipPath: clip(4) }}>
                {r.status === "tamamlandı" ? "✓ TAMAM" : "⏳ BEKLE"}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
