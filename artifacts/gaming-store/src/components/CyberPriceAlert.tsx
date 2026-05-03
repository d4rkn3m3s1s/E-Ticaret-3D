import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellOff, TrendingDown, Check } from "lucide-react";

interface CyberPriceAlertProps {
  productId?: number;
  productName?: string;
  currentPrice?: number;
  color?: string;
}

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberPriceAlert({
  productName = "Bu Ürün",
  currentPrice = 12999,
  color = "#00ff41",
}: CyberPriceAlertProps) {
  const [active, setActive] = useState(false);
  const [targetPrice, setTargetPrice] = useState(Math.round(currentPrice * 0.85));
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState("");

  const discount = Math.round(((currentPrice - targetPrice) / currentPrice) * 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setActive(false); }, 3000);
  };

  return (
    <div>
      <button
        onClick={() => setActive(a => !a)}
        className="flex items-center gap-1.5 px-3 py-2 border text-[8px] font-black uppercase tracking-wide transition-all"
        style={{
          clipPath: clip(5),
          borderColor: active ? `${color}50` : "rgba(255,255,255,0.10)",
          color: active ? color : "rgba(255,255,255,0.35)",
          background: active ? `${color}08` : "transparent",
        }}>
        {active ? <BellOff className="h-3 w-3" /> : <Bell className="h-3 w-3" />}
        {active ? "Alarmı Kapat" : "Fiyat Alarmı Kur"}
      </button>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            className="mt-2 border bg-[#060606] overflow-hidden"
            style={{ clipPath: clip(8), borderColor: `${color}25` }}>

            {submitted ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex items-center gap-2.5 px-4 py-3">
                <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: color }}>
                  <Check className="h-3.5 w-3.5 text-black" />
                </div>
                <div>
                  <div className="text-[9px] font-black" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>Fiyat Alarmı Kuruldu!</div>
                  <div className="text-[7px] font-mono text-white/30">{targetPrice.toLocaleString("tr-TR")} ₺ altına düşünce bildirim alacaksın</div>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="p-3 space-y-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <TrendingDown className="h-3 w-3" style={{ color }} />
                  <span className="text-[8px] font-black uppercase tracking-widest" style={{ color }}>Hedef Fiyat Belirle</span>
                </div>

                <div className="text-[7px] font-mono text-white/30 truncate">Ürün: {productName}</div>

                <div>
                  <label className="text-[7px] font-mono text-white/30 block mb-1">
                    Hedef Fiyat (Güncel: {currentPrice.toLocaleString("tr-TR")} ₺)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range" min={Math.round(currentPrice * 0.5)} max={currentPrice - 1}
                      value={targetPrice}
                      onChange={e => setTargetPrice(Number(e.target.value))}
                      className="flex-1 h-0.5 accent-primary cursor-pointer" style={{ accentColor: color }} />
                    <span className="text-[9px] font-black font-mono shrink-0" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {targetPrice.toLocaleString("tr-TR")} ₺
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="text-[7px] font-mono mt-0.5" style={{ color: `${color}80` }}>
                      -%{discount} indirim bekliyorsun
                    </div>
                  )}
                </div>

                <div>
                  <input
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="E-posta adresin"
                    className="w-full bg-white/4 border border-white/8 px-3 py-1.5 text-[8px] font-mono text-white/60 placeholder:text-white/15 outline-none focus:border-white/20"
                    style={{ clipPath: clip(4) }} />
                </div>

                <button type="submit"
                  className="w-full py-2 text-[9px] font-black uppercase tracking-wide text-black transition-all"
                  style={{ clipPath: clip(5), background: color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  Alarmı Kur
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
