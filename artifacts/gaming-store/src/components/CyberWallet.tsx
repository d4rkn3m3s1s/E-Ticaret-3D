import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, Gift, Star, Zap } from "lucide-react";

interface Transaction {
  id: number;
  type: "earned" | "spent" | "bonus";
  amount: number;
  label: string;
  date: string;
}

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TRANSACTIONS: Transaction[] = [
  { id: 1, type: "earned", amount: 450, label: "RTX 4090 alışverişi", date: "2 saat önce" },
  { id: 2, type: "bonus", amount: 200, label: "İlk sipariş bonusu", date: "2 saat önce" },
  { id: 3, type: "spent", amount: 500, label: "Gaming Mouse indirimi", date: "3 gün önce" },
  { id: 4, type: "earned", amount: 150, label: "Yorum bonusu", date: "1 hafta önce" },
  { id: 5, type: "earned", amount: 75, label: "Arkadaş daveti", date: "2 hafta önce" },
];

export function CyberWallet() {
  const [tab, setTab] = useState<"overview" | "history">("overview");
  const balance = 2450;
  const pending = 650;

  const typeConfig = {
    earned: { color: "#00ff41", icon: ArrowDownLeft, sign: "+" },
    spent: { color: "#ef4444", icon: ArrowUpRight, sign: "-" },
    bonus: { color: "#f59e0b", icon: Gift, sign: "+" },
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Wallet className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Tekden Cüzdanım
        </span>
      </div>

      {/* Balance card */}
      <div className="p-4 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
        <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest mb-1">Mevcut Bakiye</div>
        <div className="text-4xl font-black text-primary mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          {balance.toLocaleString("tr-TR")} <span className="text-xl">TP</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[7px] font-mono text-white/25">
            <span className="text-amber-400/80">+{pending.toLocaleString("tr-TR")} TP</span> beklemede
          </div>
          <div className="text-[7px] font-mono text-white/20">≈ {Math.round(balance / 100).toLocaleString("tr-TR")} ₺ değerinde</div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-3">
          <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[8px] font-black uppercase tracking-wide border border-primary/30 bg-primary/8 text-primary hover:bg-primary/15 transition-all"
            style={{ clipPath: clip(5), fontFamily: "'Barlow Condensed',sans-serif" }}>
            <Plus className="h-3 w-3" /> Puan Kazan
          </button>
          <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[8px] font-black uppercase tracking-wide border border-white/10 text-white/40 hover:border-white/20 hover:text-white/60 transition-all"
            style={{ clipPath: clip(5), fontFamily: "'Barlow Condensed',sans-serif" }}>
            <Zap className="h-3 w-3" /> Harca
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5">
        {(["overview", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-[8px] font-black uppercase tracking-widest transition-all ${tab === t ? "text-primary border-b border-primary" : "text-white/25 hover:text-white/50"}`}
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            {t === "overview" ? "Genel" : "Geçmiş"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === "overview" && (
          <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-4">
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: "Bu Ay Kazanılan", value: "1,250 TP", color: "#00ff41", icon: Star },
                { label: "Bu Ay Harcanan", value: "800 TP", color: "#ef4444", icon: ArrowUpRight },
                { label: "Toplam Kazanılan", value: "12,450 TP", color: "#f59e0b", icon: Gift },
                { label: "Seviye Bonusu", value: "x1.5", color: "#a78bfa", icon: Zap },
              ].map(({ label, value, color, icon: Icon }) => (
                <div key={label} className="p-2.5 border border-white/6 bg-white/2" style={{ clipPath: clip(5) }}>
                  <div className="flex items-center gap-1 mb-1">
                    <Icon className="h-2.5 w-2.5" style={{ color }} />
                    <span className="text-[6px] font-mono text-white/20 uppercase">{label}</span>
                  </div>
                  <div className="text-sm font-black font-mono" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === "history" && (
          <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="divide-y divide-white/4 max-h-48 overflow-y-auto">
            {TRANSACTIONS.map((tx, i) => {
              const cfg = typeConfig[tx.type];
              const Icon = cfg.icon;
              return (
                <motion.div key={tx.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 px-4 py-2.5">
                  <div className="w-7 h-7 flex items-center justify-center border shrink-0"
                    style={{ clipPath: clip(4), borderColor: `${cfg.color}30`, background: `${cfg.color}10` }}>
                    <Icon className="h-3 w-3" style={{ color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[8px] font-bold text-white/60 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{tx.label}</div>
                    <div className="text-[6px] font-mono text-white/20">{tx.date}</div>
                  </div>
                  <div className="text-[9px] font-black font-mono shrink-0" style={{ color: cfg.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {cfg.sign}{tx.amount} TP
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
