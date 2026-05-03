import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Check, Loader2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Props {
  open: boolean;
  onClose: () => void;
  productId: number;
  productName: string;
}

export function StockNotifyModal({ open, onClose, productId, productName }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true); setError("");
    try {
      const r = await fetch(`${BASE}/api/stock-notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), productId }),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error ?? "Hata oluştu"); return; }
      if (d.inStock) { setError("Ürün zaten stokta! Hemen satın alabilirsiniz."); return; }
      setDone(true);
    } catch { setError("Bağlantı hatası, tekrar dene."); }
    finally { setLoading(false); }
  };

  const clip = "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-[#0a0a0a] border border-primary/30"
            style={{ clipPath: clip }}
          >
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary/50 pointer-events-none" />
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 border border-primary/30 bg-primary/8">
                    <Bell className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest">/// BİLDİRİM</div>
                    <h3 className="font-mono font-black text-sm text-white">STOK BİLDİRİMİ</h3>
                  </div>
                </div>
                <button onClick={onClose} className="text-white/20 hover:text-white/60 transition-colors"><X className="h-4 w-4" /></button>
              </div>

              {done ? (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="py-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto mb-3">
                    <Check className="h-6 w-6 text-primary" />
                  </div>
                  <p className="font-mono font-black text-white text-sm mb-1">Kaydedildi!</p>
                  <p className="text-xs text-white/40">Ürün stoğa girince <span className="text-primary">{email}</span> adresine bildirim gönderilecek.</p>
                  <button onClick={onClose} className="mt-4 px-4 py-1.5 text-[10px] font-mono font-black text-black bg-primary" style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                    Kapat
                  </button>
                </motion.div>
              ) : (
                <>
                  <p className="text-xs text-white/40 mb-4 leading-relaxed">
                    <span className="text-white/60 font-bold">{productName}</span> stoğa girdiğinde e-posta bildirimi al.
                  </p>
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <input
                      type="email" value={email} onChange={e => setEmail(e.target.value)} required
                      placeholder="e-posta@adresiniz.com"
                      className="w-full px-3 py-2.5 text-xs font-mono bg-black/50 border border-white/10 text-white/70 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
                      style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}
                    />
                    {error && <p className="text-[10px] text-secondary font-mono">{error}</p>}
                    <div className="flex gap-2">
                      <button type="submit" disabled={loading}
                        className="flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                        style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Bell className="h-3 w-3" />Bildir</>}
                      </button>
                      <button type="button" onClick={onClose}
                        className="px-4 py-2.5 text-[10px] font-mono text-white/30 border border-white/10 hover:border-white/30 transition-colors"
                        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                        İptal
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
