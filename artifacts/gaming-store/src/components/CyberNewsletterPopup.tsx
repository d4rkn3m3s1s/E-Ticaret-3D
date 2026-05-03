import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Zap, Gift } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberNewsletterPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const already = sessionStorage.getItem("newsletter_shown");
    if (already) return;
    const t = setTimeout(() => { setOpen(true); sessionStorage.setItem("newsletter_shown", "1"); }, 12000);
    return () => clearTimeout(t);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setTimeout(() => setOpen(false), 2500);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]" />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none">

            <div className="w-full max-w-md pointer-events-auto border border-primary/20 bg-[#070707] overflow-hidden shadow-2xl shadow-primary/5"
              style={{ clipPath: clip(16) }}>
              <div className="h-0.5 bg-gradient-to-r from-primary/60 via-primary/20 to-transparent" />

              <button onClick={() => setOpen(false)} className="absolute top-3 right-3 text-white/15 hover:text-white/50 transition-colors z-10">
                <X className="h-4 w-4" />
              </button>

              <div className="p-8 text-center">
                <AnimatePresence mode="wait">
                  {!submitted ? (
                    <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <Zap className="h-5 w-5 text-primary" />
                        <Mail className="h-6 w-6 text-primary" />
                        <Zap className="h-5 w-5 text-primary" />
                      </div>
                      <h2 className="text-3xl font-black uppercase text-white/85 mb-2 leading-tight"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                        Flash İndirimlerden<br />
                        <span className="text-primary">İLK SEN</span> Haberdar Ol
                      </h2>
                      <p className="text-[9px] font-mono text-white/30 mb-1">Bültenimize katıl, anında</p>
                      <div className="flex items-center justify-center gap-2 mb-6">
                        <Gift className="h-3.5 w-3.5 text-primary" />
                        <span className="text-[10px] font-black text-primary uppercase tracking-wide">500 puan + %5 hoş geldin kuponu</span>
                      </div>
                      <form onSubmit={submit}>
                        <div className="flex gap-2 mb-3">
                          <input value={email} onChange={e => setEmail(e.target.value)} type="email" required
                            placeholder="e-posta@adresin.com"
                            className="flex-1 bg-white/4 border border-white/10 text-white/60 text-[9px] font-mono px-3 py-2.5 outline-none focus:border-primary/40 transition-colors placeholder:text-white/15"
                            style={{ clipPath: clip(6) }} />
                          <button type="submit"
                            className="px-5 py-2.5 text-[9px] font-black uppercase text-black shrink-0 tracking-wide"
                            style={{ clipPath: clip(6), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
                            Katıl
                          </button>
                        </div>
                        <p className="text-[6px] font-mono text-white/12">Kişisel verileriniz 3. şahıslarla paylaşılmaz. İstediğiniz zaman çıkabilirsiniz.</p>
                      </form>
                    </motion.div>
                  ) : (
                    <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                      <div className="text-5xl mb-4">🎉</div>
                      <div className="text-2xl font-black text-primary uppercase" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                        Hoş Geldin!
                      </div>
                      <div className="text-[9px] font-mono text-white/35 mt-2">500 TP hesabına eklendi!</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
