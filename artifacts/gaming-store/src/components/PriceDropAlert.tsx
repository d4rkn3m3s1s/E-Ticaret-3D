import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellOff, Check, ChevronDown } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Props {
  productId: number;
  currentPrice: number;
}

export function PriceDropAlert({ productId, currentPrice }: Props) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [targetPrice, setTargetPrice] = useState(Math.round(currentPrice * 0.9));
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email) return;
    setLoading(true);
    try {
      await fetch(`${BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, productId, targetPrice }),
      });
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-3 py-2 border border-white/8 hover:border-primary/30 bg-white/1 hover:bg-primary/3 transition-all text-left group"
        style={{ clipPath: clip(6) }}>
        <div className="flex items-center gap-2">
          <Bell className="h-3 w-3 text-primary/50 group-hover:text-primary transition-colors" />
          <span className="text-[9px] font-mono font-black text-white/30 group-hover:text-white/60 uppercase tracking-wider transition-colors">Fiyat Düşünce Bildir</span>
        </div>
        <ChevronDown className={`h-3 w-3 text-white/15 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden">
            <div className="p-3 border border-t-0 border-white/6 bg-[#080808] space-y-2.5" style={{ clipPath: clip(6) }}>
              {sent ? (
                <div className="flex items-center gap-2 py-1">
                  <Check className="h-4 w-4 text-primary" />
                  <span className="text-[9px] font-mono text-primary">Alarm kuruldu! Fiyat düşünce haber vereceğiz.</span>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-[7px] font-mono text-white/20 uppercase tracking-wider block mb-1">Hedef Fiyat</label>
                    <div className="flex items-center gap-1">
                      <input type="number" value={targetPrice}
                        onChange={e => setTargetPrice(Number(e.target.value))}
                        className="flex-1 bg-white/4 border border-white/8 px-2 py-1.5 text-[9px] font-mono text-white outline-none focus:border-primary/40 transition-colors"
                        style={{ clipPath: clip(4) }} />
                      <span className="text-[9px] font-mono text-white/20">₺</span>
                    </div>
                    <div className="text-[7px] font-mono text-primary/40 mt-0.5">
                      %{Math.round((1 - targetPrice / currentPrice) * 100)} indirim = ₺{(currentPrice - targetPrice).toLocaleString()} tasarruf
                    </div>
                  </div>
                  <div>
                    <label className="text-[7px] font-mono text-white/20 uppercase tracking-wider block mb-1">E-posta Adresin</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      placeholder="oyuncu@mail.com"
                      className="w-full bg-white/4 border border-white/8 px-2 py-1.5 text-[9px] font-mono text-white outline-none focus:border-primary/40 transition-colors placeholder:text-white/15"
                      style={{ clipPath: clip(4) }} />
                  </div>
                  <button onClick={handleSubmit} disabled={loading || !email}
                    className="w-full py-1.5 font-mono font-black text-[9px] uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-all"
                    style={{ clipPath: clip(5) }}>
                    {loading ? "Kaydediliyor..." : "Alarm Kur"}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
