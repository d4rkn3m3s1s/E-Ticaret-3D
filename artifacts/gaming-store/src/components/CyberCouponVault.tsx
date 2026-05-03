import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tag, Copy, Check, Clock, Zap, Gift, Lock } from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  discount: string;
  type: "pct" | "fixed" | "free_ship";
  expires: string;
  minOrder?: number;
  category?: string;
  uses: number;
  maxUses: number;
  locked?: boolean;
  requiredPoints?: number;
}

const COUPONS: Coupon[] = [
  { id: "c1", code: "CYBER25", discount: "%25 İndirim", type: "pct", expires: "15 May 2025", minOrder: 15000, category: "Ekran Kartı", uses: 847, maxUses: 1000 },
  { id: "c2", code: "GPU5K", discount: "5.000₺ İndirim", type: "fixed", expires: "20 May 2025", minOrder: 40000, category: "GPU", uses: 234, maxUses: 500 },
  { id: "c3", code: "SHIPFREE", discount: "Ücretsiz Kargo", type: "free_ship", expires: "31 May 2025", uses: 1240, maxUses: 2000 },
  { id: "c4", code: "VIP30", discount: "%30 İndirim", type: "pct", expires: "10 May 2025", minOrder: 25000, uses: 89, maxUses: 100, locked: true, requiredPoints: 2000 },
  { id: "c5", code: "NEWUSER15", discount: "%15 İndirim", type: "pct", expires: "31 May 2025", uses: 3421, maxUses: 10000 },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TYPE_COLORS = { pct: "#00ff41", fixed: "#a78bfa", free_ship: "#00d4ff" };

export function CyberCouponVault() {
  const [copied, setCopied] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pct" | "fixed" | "free_ship">("all");

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(code);
    setTimeout(() => setCopied(null), 1800);
  };

  const filtered = filter === "all" ? COUPONS : COUPONS.filter(c => c.type === filter);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Tag className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Kupon Kasası</span>
        </div>
        <div className="flex gap-1">
          {[["all", "Tümü"], ["pct", "%"], ["fixed", "₺"], ["free_ship", "🚚"]].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val as typeof filter)}
              className="px-2 py-0.5 text-[6px] font-black uppercase transition-all"
              style={{ clipPath: clip(3), background: filter === val ? "rgba(0,255,65,0.1)" : "transparent", border: `1px solid ${filter === val ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.06)"}`, color: filter === val ? "#00ff41" : "rgba(255,255,255,0.2)" }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 space-y-2">
        <AnimatePresence>
          {filtered.map((coupon, i) => {
            const color = TYPE_COLORS[coupon.type];
            const isCopied = copied === coupon.code;
            const usagePct = (coupon.uses / coupon.maxUses) * 100;
            const isAlmostGone = usagePct > 85;

            return (
              <motion.div key={coupon.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ delay: i * 0.05 }}
                className="border overflow-hidden"
                style={{ clipPath: clip(8), borderColor: coupon.locked ? "rgba(255,255,255,0.06)" : `${color}25`, background: coupon.locked ? "rgba(255,255,255,0.01)" : `${color}05`, opacity: coupon.locked ? 0.6 : 1 }}>

                <div className="flex items-center gap-3 px-3 py-2.5">
                  {/* Icon */}
                  <div className="w-8 h-8 flex items-center justify-center border shrink-0"
                    style={{ clipPath: clip(6), borderColor: `${color}30`, background: `${color}12` }}>
                    {coupon.locked ? <Lock className="h-3.5 w-3.5 text-white/20" /> : <Gift className="h-3.5 w-3.5" style={{ color }} />}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="font-mono font-black text-[9px] text-white/80" style={{ letterSpacing: "0.08em" }}>{coupon.code}</span>
                      {isAlmostGone && (
                        <span className="text-[5px] font-black border border-red-500/30 bg-red-500/10 text-red-400 px-1 py-px"
                          style={{ clipPath: clip(2) }}>Az Kaldı!</span>
                      )}
                    </div>
                    <div className="text-[8px] font-black" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{coupon.discount}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {coupon.minOrder && (
                        <span className="text-[6px] font-mono text-white/20">Min. {coupon.minOrder.toLocaleString("tr-TR")}₺</span>
                      )}
                      {coupon.category && (
                        <span className="text-[6px] font-mono text-white/20">• {coupon.category}</span>
                      )}
                      <div className="flex items-center gap-0.5 text-white/20">
                        <Clock className="h-2 w-2" />
                        <span className="text-[6px] font-mono">{coupon.expires}</span>
                      </div>
                    </div>
                    {/* Usage bar */}
                    <div className="mt-1.5 h-0.5 bg-white/6" style={{ clipPath: clip(2) }}>
                      <div className="h-full transition-all" style={{ width: `${usagePct}%`, background: isAlmostGone ? "#ef4444" : color }} />
                    </div>
                    <div className="text-[5px] font-mono text-white/12 mt-0.5">{coupon.uses}/{coupon.maxUses} kullanım</div>
                  </div>

                  {/* Copy button */}
                  {coupon.locked ? (
                    <div className="shrink-0 text-center">
                      <div className="text-[6px] font-mono text-white/20">{coupon.requiredPoints} TP</div>
                      <div className="text-[6px] font-mono text-white/15">gerekli</div>
                    </div>
                  ) : (
                    <button onClick={() => handleCopy(coupon.code)}
                      className="shrink-0 flex flex-col items-center gap-1 border px-2.5 py-1.5 transition-all"
                      style={{ clipPath: clip(5), borderColor: isCopied ? "rgba(0,255,65,0.4)" : `${color}25`, background: isCopied ? "rgba(0,255,65,0.1)" : `${color}06` }}>
                      {isCopied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" style={{ color }} />}
                      <span className="text-[5px] font-mono" style={{ color: isCopied ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                        {isCopied ? "Kopyalandı" : "Kopyala"}
                      </span>
                    </button>
                  )}
                </div>

                {/* Locked overlay banner */}
                {coupon.locked && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 border-t border-white/4 bg-white/2">
                    <Zap className="h-2.5 w-2.5 text-yellow-400" />
                    <span className="text-[6px] font-mono text-white/25">
                      Bu kuponu açmak için <span className="text-yellow-400 font-bold">{coupon.requiredPoints} Tekden Puan</span> harca
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
