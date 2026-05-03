import { useState } from "react";
import { Mail, Zap, Check } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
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
    <div className="space-y-2">
      <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-2">/// BÜLTEN</div>
      {done ? (
        <div className="flex items-center gap-2 text-[9px] font-mono text-primary">
          <Check className="h-3 w-3" /> Abone oldun!
        </div>
      ) : (
        <form onSubmit={submit} className="flex gap-1.5">
          <div className="flex-1 flex items-center gap-2 bg-white/4 border border-white/8 px-2.5 py-2"
            style={{ clipPath: clip(5) }}>
            <Mail className="h-3 w-3 text-white/15 shrink-0" />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="E-posta adresin"
              className="bg-transparent text-[9px] text-white/60 placeholder:text-white/15 outline-none w-full font-mono"
            />
          </div>
          <button type="submit" disabled={loading || !email}
            className="px-3 py-2 font-mono font-black text-[8px] uppercase text-black bg-primary disabled:opacity-40 transition-all flex items-center gap-1"
            style={{ clipPath: clip(5) }}>
            <Zap className="h-2.5 w-2.5" />
            {loading ? "..." : "Abone Ol"}
          </button>
        </form>
      )}
      <div className="text-[6px] font-mono text-white/10">Spam yok. İstediğin zaman çıkabilirsin.</div>
    </div>
  );
}
