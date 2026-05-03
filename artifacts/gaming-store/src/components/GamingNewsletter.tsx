import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Zap, Gift, Bell, Check } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const PERKS = [
  { icon: Zap, text: "Flash satış bildirimleri" },
  { icon: Gift, text: "Özel kupon kodları" },
  { icon: Bell, text: "Fiyat düşüş uyarıları" },
];

export function GamingNewsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch(`${BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch {}
    setDone(true);
    setLoading(false);
  }

  return (
    <section className="py-14 border-y border-white/5 relative overflow-hidden bg-[#060606]">
      {/* Background grid */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]"
        style={{ backgroundImage: "linear-gradient(rgba(0,255,65,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,1) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
      {/* Radial glow */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 100%,rgba(0,255,65,0.04),transparent 70%)" }} />

      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-primary/20 bg-primary/5 mb-5"
            style={{ clipPath: clip(6) }}>
            <Mail className="h-3 w-3 text-primary/60" />
            <span className="text-[8px] font-mono font-black text-primary/60 uppercase tracking-widest">BÜLTEN</span>
          </div>

          <h2 className="font-mono font-black text-3xl md:text-4xl tracking-wider text-white mb-2"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            FIRSATLARDAN İLK SEN HABER AL
          </h2>
          <p className="text-sm text-white/30 mb-6 font-mono">
            Haftalık flash satışlar, özel teklifler ve yeni ürün duyuruları
          </p>

          {/* Perks */}
          <div className="flex items-center justify-center gap-4 mb-8 flex-wrap">
            {PERKS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-1.5">
                <Icon className="h-3 w-3 text-primary/50" />
                <span className="text-[9px] font-mono text-white/30">{text}</span>
              </div>
            ))}
          </div>

          {done ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-3 py-4 px-6 border border-primary/30 bg-primary/8 mx-auto max-w-md"
              style={{ clipPath: clip(10) }}>
              <div className="w-7 h-7 flex items-center justify-center bg-primary/20 border border-primary/40" style={{ clipPath: clip(5) }}>
                <Check className="h-4 w-4 text-primary" />
              </div>
              <div className="text-left">
                <div className="text-[10px] font-mono font-black text-primary uppercase tracking-wider">Abone oldun!</div>
                <div className="text-[8px] font-mono text-white/30">Hoş geldin, haberler yakında geliyor.</div>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="ornek@mail.com"
                required
                className="flex-1 bg-white/4 border border-white/10 px-4 py-3 text-sm font-mono text-white placeholder:text-white/15 outline-none focus:border-primary/40 transition-colors"
                style={{ clipPath: clip(8) }}
              />
              <button type="submit" disabled={loading}
                className="px-6 py-3 font-mono font-black text-[10px] uppercase tracking-widest text-black bg-primary hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-2"
                style={{ clipPath: clip(8) }}>
                {loading ? "..." : <><Zap className="h-3.5 w-3.5" /> Abone Ol</>}
              </button>
            </form>
          )}

          <div className="text-[7px] font-mono text-white/10 mt-4">Spam yok. İstediğin zaman çıkabilirsin.</div>
        </div>
      </div>
    </section>
  );
}
