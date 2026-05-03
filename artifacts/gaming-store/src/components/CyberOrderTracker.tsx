import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Truck, CheckCircle, Clock, Search, MapPin, Zap } from "lucide-react";

const MOCK_ORDERS = [
  { code: "TK2026050312345", product: "RTX 4090 ASUS ROG STRIX 24GB", status: 3, date: "3 May 2026", estimatedDelivery: "5 May 2026", carrier: "Yurtiçi Kargo" },
  { code: "TK2026042598765", product: "Razer DeathAdder V3 HyperSpeed", status: 4, date: "25 Nis 2026", estimatedDelivery: "27 Nis 2026", carrier: "MNG Kargo" },
];

const STEPS = [
  { icon: Clock, label: "Sipariş Alındı" },
  { icon: Package, label: "Hazırlanıyor" },
  { icon: Truck, label: "Kargoya Verildi" },
  { icon: MapPin, label: "Dağıtımda" },
  { icon: CheckCircle, label: "Teslim Edildi" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberOrderTracker() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<typeof MOCK_ORDERS[0] | null>(null);
  const [notFound, setNotFound] = useState(false);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const found = MOCK_ORDERS.find(o => o.code.toLowerCase().includes(query.toLowerCase()));
    if (found) { setResult(found); setNotFound(false); }
    else { setResult(null); setNotFound(true); }
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Package className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Sipariş Takip</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Search form */}
        <form onSubmit={search} className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 border border-white/8 bg-white/3 px-3 py-2"
            style={{ clipPath: clip(6) }}>
            <Search className="h-3.5 w-3.5 text-white/20 shrink-0" />
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Sipariş numarası veya TK kod..."
              className="flex-1 bg-transparent text-[9px] font-mono text-white/60 placeholder:text-white/15 outline-none" />
          </div>
          <button type="submit"
            className="px-4 py-2 text-[9px] font-black uppercase tracking-wide text-black"
            style={{ clipPath: clip(5), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
            Sorgula
          </button>
        </form>

        {/* Quick demo */}
        <div className="flex gap-1.5 flex-wrap">
          <span className="text-[6px] font-mono text-white/15 uppercase">Örnek:</span>
          {MOCK_ORDERS.map(o => (
            <button key={o.code} onClick={() => { setQuery(o.code); setResult(o); setNotFound(false); }}
              className="text-[7px] font-mono text-primary/60 hover:text-primary transition-colors underline decoration-dashed">
              {o.code.slice(-6)}...
            </button>
          ))}
        </div>

        {/* Not found */}
        <AnimatePresence>
          {notFound && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-center py-4 text-[8px] font-mono text-red-400/60">
              Sipariş bulunamadı. Lütfen kodunuzu kontrol edin.
            </motion.div>
          )}
        </AnimatePresence>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="border border-white/8 overflow-hidden" style={{ clipPath: clip(10) }}>

              {/* Order info */}
              <div className="px-3 py-2.5 border-b border-white/5 bg-white/2">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[7px] font-mono text-white/20">{result.code}</span>
                  <span className="text-[6px] font-mono border border-primary/30 bg-primary/8 text-primary px-1.5 py-0.5">{result.carrier}</span>
                </div>
                <div className="text-[9px] font-bold text-white/65 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{result.product}</div>
                <div className="text-[7px] font-mono text-white/20 mt-0.5">Tahmini Teslimat: <span className="text-primary/70">{result.estimatedDelivery}</span></div>
              </div>

              {/* Steps */}
              <div className="p-3">
                <div className="relative flex items-center justify-between">
                  {/* Track line */}
                  <div className="absolute left-0 right-0 top-4 h-0.5 bg-white/5 z-0" />
                  <motion.div className="absolute left-0 top-4 h-0.5 bg-primary z-0"
                    initial={{ width: 0 }}
                    animate={{ width: `${(result.status / (STEPS.length - 1)) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }} />

                  {STEPS.map((step, i) => {
                    const Icon = step.icon;
                    const done = i < result.status;
                    const active = i === result.status;
                    return (
                      <div key={step.label} className="flex flex-col items-center gap-1 z-10">
                        <motion.div
                          className="w-8 h-8 flex items-center justify-center border"
                          style={{
                            clipPath: clip(5),
                            borderColor: done || active ? (active ? "rgba(0,255,65,0.6)" : "rgba(0,255,65,0.3)") : "rgba(255,255,255,0.08)",
                            background: done ? "rgba(0,255,65,0.12)" : active ? "rgba(0,255,65,0.08)" : "#060606",
                          }}
                          animate={active ? { boxShadow: ["0 0 0px rgba(0,255,65,0)", "0 0 10px rgba(0,255,65,0.3)", "0 0 0px rgba(0,255,65,0)"] } : {}}
                          transition={{ duration: 1.5, repeat: Infinity }}>
                          <Icon className="h-3.5 w-3.5" style={{ color: done || active ? "#00ff41" : "rgba(255,255,255,0.15)" }} />
                        </motion.div>
                        <div className="text-center">
                          <div className="text-[5px] font-mono uppercase leading-tight max-w-[40px] text-center"
                            style={{ color: done || active ? "#00ff41" : "rgba(255,255,255,0.2)" }}>
                            {step.label}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Estimated */}
              <div className="border-t border-white/5 px-3 py-2 flex items-center gap-1.5">
                <Zap className="h-2.5 w-2.5 text-primary" />
                <span className="text-[7px] font-mono text-white/30">Kargo güncellemesi bekleniyor...</span>
                <motion.div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                  animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
