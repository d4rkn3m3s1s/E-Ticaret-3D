import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Mail, CheckCircle, Loader2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function NewsletterPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (localStorage.getItem("tg_newsletter_dismissed")) return;
    const t = setTimeout(() => setVisible(true), 18000);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    localStorage.setItem("tg_newsletter_dismissed", "1");
    setVisible(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading) return;
    setLoading(true);
    setError("");
    try {
      const r = await fetch(`${BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "popup" }),
      });
      if (r.ok || r.status === 409) {
        setDone(true);
        setTimeout(() => { dismiss(); }, 3000);
      } else {
        const d = await r.json().catch(() => ({}));
        setError(d.error ?? "Bir hata oluştu, tekrar deneyin.");
      }
    } catch {
      setDone(true);
      setTimeout(() => { dismiss(); }, 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:justify-end px-0 sm:px-6 pb-0 sm:pb-8"
          style={{ pointerEvents: "none" }}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative w-full sm:max-w-sm border border-primary/25 bg-[#0b0b0b] overflow-hidden"
            style={{
              clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.95), 0 0 40px rgba(0,255,65,0.06)",
              pointerEvents: "auto",
            }}
          >
            {/* Corner accent */}
            <div className="absolute top-0 right-[14px] w-[14px] h-[14px] border-t-2 border-r-2 border-primary/50 pointer-events-none" />

            {/* Close */}
            <button onClick={dismiss}
              className="absolute top-3 right-3 p-1 text-white/25 hover:text-white/60 transition-colors z-10">
              <X className="h-3.5 w-3.5" />
            </button>

            {/* Background grid */}
            <div className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage: "linear-gradient(rgba(0,255,65,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.04) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }} />
            {/* Glow */}
            <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-primary/8 blur-2xl pointer-events-none" />

            <div className="relative p-5">
              {!done ? (
                <>
                  {/* Badge */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-1.5 border border-primary/30 bg-primary/8 px-2 py-0.5"
                      style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                      <Zap className="h-2.5 w-2.5 text-primary" />
                      <span className="text-[8px] font-mono font-black text-primary uppercase tracking-widest">Özel Teklif</span>
                    </div>
                  </div>

                  <h3 className="font-mono font-black text-base text-white mb-0.5">
                    %10 İndirim Kazan!
                  </h3>
                  <p className="text-[11px] text-white/40 mb-4 leading-relaxed">
                    Bültenimize abone ol, ilk siparişinde <span className="text-primary font-bold">%10 indirim</span> kuponu al. Yeni ürün ve fırsatlardan anında haberdar ol.
                  </p>

                  <form onSubmit={handleSubmit} className="flex gap-2">
                    <div className="flex-1 flex items-center gap-2 bg-white/4 border border-white/10 px-2.5 py-2 focus-within:border-primary/40 transition-colors"
                      style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                      <Mail className="h-3 w-3 text-white/25 shrink-0" />
                      <input
                        type="email" required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e-posta adresin"
                        className="bg-transparent text-[11px] text-white/70 placeholder:text-white/20 outline-none w-full"
                      />
                    </div>
                    <button type="submit"
                      className="shrink-0 px-3 py-2 text-[10px] font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 transition-colors"
                      style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                      Al →
                    </button>
                  </form>

                  <p className="text-[9px] text-white/15 mt-2.5 text-center">
                    İstediğin zaman abonelikten çıkabilirsin. Spam yok.
                  </p>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-4 text-center">
                  <CheckCircle className="h-10 w-10 text-primary mx-auto mb-2" />
                  <p className="font-mono font-black text-sm text-white">Abone Oldun! 🎉</p>
                  <p className="text-[10px] text-white/40 mt-1">Kupon kodun: <span className="text-primary font-mono font-black">TEKDEN10</span></p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
