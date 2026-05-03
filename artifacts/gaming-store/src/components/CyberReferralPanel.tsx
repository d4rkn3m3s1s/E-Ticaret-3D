import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Copy, Check, Users, Gift, TrendingUp } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const REFERRALS = [
  { name: "Ahmet Y.", date: "3 gün önce", earned: 250, status: "tamamlandı" },
  { name: "Elif K.", date: "1 hafta önce", earned: 250, status: "tamamlandı" },
  { name: "Can D.", date: "2 hafta önce", earned: 100, status: "beklemede" },
];

export function CyberReferralPanel() {
  const [copied, setCopied] = useState(false);
  const referralCode = "TEKDEN-X7K9M";

  const copy = () => {
    navigator.clipboard.writeText(referralCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalEarned = REFERRALS.filter(r => r.status === "tamamlandı").reduce((s, r) => s + r.earned, 0);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Share2 className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Arkadaşını Davet Et</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Davet Edilen", value: REFERRALS.length, icon: Users, color: "#00d4ff" },
            { label: "Kazanılan TP", value: totalEarned, icon: Gift, color: "#00ff41" },
            { label: "Dönüşüm", value: "67%", icon: TrendingUp, color: "#a78bfa" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="border border-white/6 bg-white/2 p-2 text-center" style={{ clipPath: clip(5) }}>
              <Icon className="h-3 w-3 mx-auto mb-1" style={{ color }} />
              <div className="text-sm font-black font-mono" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
              <div className="text-[5px] font-mono text-white/20 uppercase mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Referral code */}
        <div>
          <div className="text-[7px] font-mono text-white/20 uppercase mb-1.5">Davet Kodun</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 border border-primary/20 bg-primary/5 px-3 py-2"
              style={{ clipPath: clip(6) }}>
              <span className="text-[11px] font-black font-mono text-primary tracking-widest"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{referralCode}</span>
            </div>
            <motion.button onClick={copy} whileTap={{ scale: 0.9 }}
              className="flex items-center gap-1.5 px-3 py-2 border text-[8px] font-black uppercase tracking-wide transition-all"
              style={{
                clipPath: clip(5),
                borderColor: copied ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.1)",
                background: copied ? "rgba(0,255,65,0.08)" : "transparent",
                color: copied ? "#00ff41" : "rgba(255,255,255,0.4)",
              }}>
              {copied ? <><Check className="h-3 w-3" /> Kopyalandı</> : <><Copy className="h-3 w-3" /> Kopyala</>}
            </motion.button>
          </div>
          <div className="text-[7px] font-mono text-white/15 mt-1.5">
            Her başarılı davet için <span className="text-primary">250 TP</span> kazan. Davet ettiğin kişi de <span className="text-primary">100 TP</span> alır!
          </div>
        </div>

        {/* Share buttons */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Twitter/X", emoji: "🐦", color: "#1da1f2" },
            { label: "WhatsApp", emoji: "💬", color: "#25d366" },
            { label: "Telegram", emoji: "✈️", color: "#0088cc" },
          ].map(({ label, emoji, color }) => (
            <button key={label}
              className="flex items-center justify-center gap-1.5 py-1.5 border text-[7px] font-bold transition-all hover:border-white/20 hover:bg-white/3"
              style={{ clipPath: clip(4), borderColor: `${color}20`, color: "rgba(255,255,255,0.4)" }}>
              <span>{emoji}</span> {label}
            </button>
          ))}
        </div>

        {/* Referral list */}
        {REFERRALS.length > 0 && (
          <div>
            <div className="text-[7px] font-mono text-white/15 uppercase mb-2">Son Davetler</div>
            <div className="space-y-1.5">
              {REFERRALS.map((r, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-2 text-[7px] font-mono">
                  <div className="w-1 h-1 rounded-full shrink-0" style={{ background: r.status === "tamamlandı" ? "#00ff41" : "#f59e0b" }} />
                  <span className="text-white/40 font-bold">{r.name}</span>
                  <span className="text-white/15">{r.date}</span>
                  <span className="ml-auto font-black" style={{ color: r.status === "tamamlandı" ? "#00ff41" : "#f59e0b" }}>
                    {r.status === "tamamlandı" ? `+${r.earned} TP` : "Beklemede"}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
