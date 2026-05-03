import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Check, Zap } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Props {
  compact?: boolean;
  color?: string;
}

export function NewsletterInline({ compact = false, color = "#00ff41" }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const r = await fetch(`${BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setStatus(r.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (compact) {
    return (
      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-[9px] font-mono" style={{ color }}>
            <Check className="h-3 w-3" />
            Abone oldunuz!
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={handleSubmit} className="flex gap-2">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="E-posta adresiniz"
              className="flex-1 bg-white/4 border border-white/8 px-3 py-2 text-[10px] font-mono text-white/60 outline-none focus:border-primary/30 transition-colors placeholder:text-white/15"
              style={{ clipPath: clip(5) }} />
            <button type="submit" disabled={status === "loading"}
              className="px-3 py-2 text-[9px] font-mono font-black uppercase tracking-wider text-black transition-colors disabled:opacity-50"
              style={{ clipPath: clip(5), background: color }}>
              {status === "loading" ? "..." : <Zap className="h-3.5 w-3.5" />}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    );
  }

  return (
    <div className="relative border overflow-hidden" style={{ clipPath: clip(14), borderColor: `${color}20`, background: `${color}05` }}>
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 0 100%, ${color}06, transparent 60%)` }} />
      <div className="relative p-6">
        <div className="text-[7px] font-mono font-black uppercase tracking-widest mb-2 opacity-50" style={{ color }}>/// BÜLTEN</div>
        <div className="font-mono font-black text-lg text-white/70 leading-tight mb-1">Fırsatları Kaçırma!</div>
        <div className="text-[9px] font-mono text-white/20 mb-4">Flash indirimler, yeni ürünler ve özel teklifler için abone ol.</div>
        <AnimatePresence mode="wait">
          {status === "success" ? (
            <motion.div key="ok" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2.5 p-3 border" style={{ clipPath: clip(6), borderColor: `${color}25`, background: `${color}08` }}>
              <Check className="h-4 w-4 shrink-0" style={{ color }} />
              <div>
                <div className="text-[9px] font-mono font-black" style={{ color }}>Teşekkürler!</div>
                <div className="text-[7px] font-mono text-white/20">Bültenimize başarıyla abone oldunuz.</div>
              </div>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={handleSubmit} className="flex gap-2">
              <div className="flex-1 relative">
                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-white/15" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="ornek@gmail.com"
                  className="w-full pl-7 pr-3 py-2.5 bg-white/3 border border-white/6 text-[10px] font-mono text-white/60 outline-none focus:border-primary/30 transition-colors placeholder:text-white/10"
                  style={{ clipPath: clip(6) }} />
              </div>
              <button type="submit" disabled={status === "loading"}
                className="px-4 py-2.5 text-[9px] font-mono font-black uppercase tracking-wider text-black transition-colors disabled:opacity-50 shrink-0"
                style={{ clipPath: clip(6), background: color }}>
                {status === "loading" ? "..." : "Abone Ol"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
        {status === "error" && (
          <div className="text-[7px] font-mono text-red-400/60 mt-1.5">Bir hata oluştu. Lütfen tekrar deneyin.</div>
        )}
      </div>
    </div>
  );
}
