import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Search, Truck, CheckCircle, Clock, ChevronDown } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const STEPS = [
  { icon: Package, label: "Sipariş Alındı", done: true },
  { icon: CheckCircle, label: "Hazırlanıyor", done: true },
  { icon: Truck, label: "Kargoda", done: false, active: true },
  { icon: CheckCircle, label: "Teslim Edildi", done: false },
];

export function OrderTrackerWidget() {
  const [open, setOpen] = useState(false);
  const [trackingNo, setTrackingNo] = useState("");
  const [result, setResult] = useState<null | { status: string; carrier: string; estimatedDate: string }>(null);
  const [loading, setLoading] = useState(false);

  async function handleTrack() {
    if (!trackingNo.trim()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setResult({
      status: "Kargoda",
      carrier: "Yurtiçi Kargo",
      estimatedDate: "Yarın, 18:00'a kadar",
    });
    setLoading(false);
  }

  return (
    <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-white/1 hover:bg-white/2 transition-colors text-left">
        <div className="w-7 h-7 flex items-center justify-center border border-white/10 bg-black/50" style={{ clipPath: clip(4) }}>
          <Package className="h-3.5 w-3.5 text-white/30" />
        </div>
        <div className="flex-1">
          <div className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest">/// SİPARİŞ TAKİP</div>
          <div className="text-[8px] font-mono text-white/15">Kargo takip numarası ile sorgula</div>
        </div>
        <ChevronDown className={`h-3.5 w-3.5 text-white/15 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="p-4 border-t border-white/5 space-y-4">
              {/* Search bar */}
              <div className="flex gap-2">
                <input value={trackingNo} onChange={e => setTrackingNo(e.target.value)}
                  placeholder="Takip numarası..."
                  className="flex-1 bg-white/4 border border-white/8 px-3 py-2 text-[9px] font-mono text-white placeholder:text-white/15 outline-none focus:border-primary/30 transition-colors"
                  style={{ clipPath: clip(5) }}
                  onKeyDown={e => e.key === "Enter" && handleTrack()}
                />
                <button onClick={handleTrack} disabled={loading}
                  className="px-3 py-2 bg-primary/10 border border-primary/30 hover:bg-primary/20 transition-colors disabled:opacity-40"
                  style={{ clipPath: clip(5) }}>
                  <Search className="h-3.5 w-3.5 text-primary" />
                </button>
              </div>

              {/* Result */}
              {result && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 border border-white/5 bg-white/1" style={{ clipPath: clip(4) }}>
                      <div className="text-[6px] font-mono text-white/15 uppercase mb-0.5">Durum</div>
                      <div className="text-[9px] font-mono font-black text-primary">{result.status}</div>
                    </div>
                    <div className="p-2 border border-white/5 bg-white/1" style={{ clipPath: clip(4) }}>
                      <div className="text-[6px] font-mono text-white/15 uppercase mb-0.5">Kargo</div>
                      <div className="text-[9px] font-mono font-black text-white/50">{result.carrier}</div>
                    </div>
                  </div>
                  <div className="p-2.5 border border-primary/15 bg-primary/4" style={{ clipPath: clip(4) }}>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-primary/50" />
                      <span className="text-[9px] font-mono text-white/40">Tahmini Teslimat:</span>
                      <span className="text-[9px] font-mono font-black text-primary">{result.estimatedDate}</span>
                    </div>
                  </div>
                  {/* Steps */}
                  <div className="relative flex justify-between">
                    <div className="absolute top-3.5 left-3.5 right-3.5 h-px bg-white/6" />
                    {STEPS.map((step, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5 z-10">
                        <div className="w-7 h-7 flex items-center justify-center border"
                          style={{
                            clipPath: clip(4),
                            borderColor: step.done ? "rgba(0,255,65,0.5)" : step.active ? "rgba(0,200,255,0.5)" : "rgba(255,255,255,0.06)",
                            background: step.done ? "rgba(0,255,65,0.12)" : step.active ? "rgba(0,200,255,0.12)" : "rgba(0,0,0,0.5)",
                          }}>
                          <step.icon className="h-3 w-3" style={{ color: step.done ? "#00ff41" : step.active ? "#00c8ff" : "rgba(255,255,255,0.2)" }} />
                        </div>
                        <span className="text-[6px] font-mono text-center leading-tight"
                          style={{ color: step.done ? "rgba(0,255,65,0.6)" : step.active ? "rgba(0,200,255,0.6)" : "rgba(255,255,255,0.15)" }}>
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
