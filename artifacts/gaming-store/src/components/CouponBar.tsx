import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tag, X, Copy, Check, Zap } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Coupon {
  code: string;
  discount: number;
  type: string;
  description: string;
}

export function CouponBar() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("tg_coupon_bar_dismissed")) {
      setDismissed(true);
      return;
    }
    fetch(`${BASE}/api/coupons/public`)
      .then(r => r.ok ? r.json() : [])
      .then((d: any) => {
        const list = Array.isArray(d) ? d : (d?.coupons ?? []);
        if (list.length > 0) setCoupons(list.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (coupons.length <= 1) return;
    const id = setInterval(() => {
      setCurrentIdx(i => (i + 1) % coupons.length);
    }, 4000);
    return () => clearInterval(id);
  }, [coupons.length]);

  const copy = () => {
    if (!coupons[currentIdx]) return;
    navigator.clipboard.writeText(coupons[currentIdx].code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  const dismiss = () => {
    sessionStorage.setItem("tg_coupon_bar_dismissed", "1");
    setDismissed(true);
  };

  if (dismissed || coupons.length === 0) return null;

  const coupon = coupons[currentIdx];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -40, opacity: 0 }}
        transition={{ duration: 0.4, type: "spring", stiffness: 300, damping: 28 }}
        className="w-full z-[60] relative"
        style={{
          background: "linear-gradient(90deg, rgba(0,255,65,0.06) 0%, rgba(0,255,65,0.03) 50%, rgba(0,200,255,0.04) 100%)",
          borderBottom: "1px solid rgba(0,255,65,0.12)",
        }}
      >
        <div className="container mx-auto px-4 h-9 flex items-center justify-center gap-3">
          {/* Icon */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Zap className="h-3 w-3 text-primary animate-pulse" />
            <span className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-[0.2em]">ÖZEL FIRSATLAR</span>
          </div>

          {/* Divider */}
          <div className="w-px h-3 bg-primary/20 shrink-0" />

          {/* Coupon text */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-2"
            >
              <span className="text-[10px] font-mono text-white/50">
                {coupon.description || (coupon.type === "percent" ? `%${coupon.discount} indirim` : `${coupon.discount} ₺ indirim`)}
              </span>
              <button
                onClick={copy}
                className="flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-mono font-black transition-all"
                style={{
                  clipPath: clip(4),
                  background: copied ? "rgba(0,255,65,0.2)" : "rgba(0,255,65,0.08)",
                  border: `1px solid ${copied ? "rgba(0,255,65,0.5)" : "rgba(0,255,65,0.25)"}`,
                  color: "#00ff41",
                }}
              >
                {copied ? (
                  <><Check className="h-2.5 w-2.5" /> Kopyalandı!</>
                ) : (
                  <><Tag className="h-2.5 w-2.5" />{coupon.code}<Copy className="h-2.5 w-2.5 ml-0.5 opacity-60" /></>
                )}
              </button>
            </motion.div>
          </AnimatePresence>

          {/* Coupon dots */}
          {coupons.length > 1 && (
            <div className="flex items-center gap-1 shrink-0">
              {coupons.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIdx(i)}
                  className="w-1 h-1 rounded-full transition-all"
                  style={{ background: i === currentIdx ? "#00ff41" : "rgba(255,255,255,0.15)" }}
                />
              ))}
            </div>
          )}

          {/* Dismiss */}
          <button
            onClick={dismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
