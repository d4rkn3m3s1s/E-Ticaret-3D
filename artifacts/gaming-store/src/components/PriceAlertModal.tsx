import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, CheckCircle, Mail, Zap, Loader2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface PriceAlertModalProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  currentPrice: number;
  productId?: number;
}

export function PriceAlertModal({ open, onClose, productName, currentPrice, productId }: PriceAlertModalProps) {
  const [email, setEmail] = useState("");
  const [threshold, setThreshold] = useState(Math.round(currentPrice * 0.9).toString());
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true); setError("");
    try {
      if (productId) {
        const r = await fetch(`${BASE}/api/price-alerts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), productId, targetPrice: parseFloat(threshold) }),
        });
        const d = await r.json();
        if (!r.ok) { setError(d.error ?? "Hata oluştu"); return; }
        if (d.alreadyReached) { setError(`Ürün zaten ${d.currentPrice?.toLocaleString("tr-TR")} ₺ fiyatında, alarm fiyatının altında!`); return; }
      } else {
        const alerts = JSON.parse(localStorage.getItem("tg_price_alerts") || "[]");
        alerts.push({ email, productName, threshold: Number(threshold), date: new Date().toISOString() });
        localStorage.setItem("tg_price_alerts", JSON.stringify(alerts));
      }
      setSaved(true);
      setTimeout(() => { setSaved(false); onClose(); }, 2500);
    } catch { setError("Bağlantı hatası, tekrar dene."); }
    finally { setLoading(false); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-4"
          style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            initial={{ scale: 0.92, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="w-full max-w-sm border border-white/10 bg-[#0a0a0a] relative"
            style={{ clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))" }}
          >
            <div className="h-[1px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
            <div className="absolute top-0 right-[14px] w-[14px] h-[14px] border-t-2 border-r-2 border-primary/50 pointer-events-none" />
            <button onClick={onClose} className="absolute top-3 right-3 p-1 text-white/30 hover:text-white/70 transition-colors z-10">
              <X className="h-4 w-4" />
            </button>

            <div className="p-6">
              {!saved ? (
                <>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-9 h-9 flex items-center justify-center border border-primary/30 bg-primary/10"
                      style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                      <Bell className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-mono font-black text-sm text-white tracking-wider">FİYAT ALARMI</h3>
                      <p className="text-[9px] text-white/30 uppercase tracking-widest font-mono">Fiyat düşünce seni bildirelim</p>
                    </div>
                  </div>

                  <div className="border border-white/6 bg-white/2 p-3 mb-5 flex items-start gap-2"
                    style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                    <Zap className="h-3.5 w-3.5 text-primary/50 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold text-white/60 line-clamp-1">{productName}</p>
                      <p className="text-[9px] text-white/30 mt-0.5">Güncel fiyat:
                        <span className="font-mono font-black text-primary ml-1">{currentPrice.toLocaleString("tr-TR")} ₺</span>
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSave} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest flex items-center gap-1.5">
                        <Mail className="h-3 w-3" /> E-posta Adresin
                      </label>
                      <input
                        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="kaan@tekden.com"
                        className="w-full px-3 py-2.5 text-sm bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
                        style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">
                        Alarm Fiyatı (₺)
                      </label>
                      <div className="relative">
                        <input
                          type="number" required value={threshold} onChange={(e) => setThreshold(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors"
                          style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-white/30">₺</span>
                      </div>
                      <div className="flex gap-1.5">
                        {[5, 10, 15, 20].map((pct) => (
                          <button key={pct} type="button"
                            onClick={() => setThreshold(Math.round(currentPrice * (1 - pct / 100)).toString())}
                            className="flex-1 text-[9px] font-mono font-black py-1 border border-white/8 text-white/30 hover:border-primary/40 hover:text-primary transition-all"
                            style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                            -%{pct}
                          </button>
                        ))}
                      </div>
                    </div>

                    {error && <p className="text-[10px] text-secondary font-mono">{error}</p>}

                    <button type="submit" disabled={loading}
                      className="w-full py-3 font-mono font-black text-xs uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                      style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))", boxShadow: "0 0 16px rgba(0,255,65,0.2)" }}>
                      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Bell className="h-3.5 w-3.5" /> Alarmı Kur</>}
                    </button>
                  </form>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
                  <CheckCircle className="h-12 w-12 text-primary mx-auto mb-3" />
                  <p className="font-mono font-black text-white text-base">Alarm Kuruldu!</p>
                  <p className="text-xs text-white/40 mt-1">{email} adresine bildirim gönderilecek.</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
