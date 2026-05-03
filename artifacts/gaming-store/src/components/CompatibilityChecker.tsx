import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, Zap, Check, AlertTriangle, ChevronDown } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const SOCKET_MAP: Record<string, string[]> = {
  "AM5": ["Ryzen 7000", "Ryzen 9000", "Ryzen AI 300"],
  "AM4": ["Ryzen 3000", "Ryzen 5000", "Ryzen 4000G"],
  "LGA1700": ["Core 12th Gen", "Core 13th Gen", "Core 14th Gen"],
  "LGA1851": ["Core Ultra 200"],
};

interface Props {
  category?: string;
}

export function CompatibilityChecker({ category = "cpu" }: Props) {
  const [open, setOpen] = useState(false);
  const [socket, setSocket] = useState("");
  const [checked, setChecked] = useState(false);

  if (!["cpu", "motherboard", "ram", "cooler"].includes(category)) return null;

  const compatible = socket ? SOCKET_MAP[socket] ?? [] : [];

  return (
    <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(8) }}>
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-white/1 hover:bg-white/2 transition-colors text-left">
        <Cpu className="h-3.5 w-3.5 text-primary/40" />
        <div className="flex-1">
          <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">UYUMLULUK KONTROL</span>
        </div>
        <ChevronDown className={`h-3.5 w-3.5 text-white/15 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="p-4 border-t border-white/5 space-y-3">
              <div>
                <label className="text-[7px] font-mono text-white/20 uppercase tracking-wider block mb-1.5">Anakart Soketi Seç</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.keys(SOCKET_MAP).map(s => (
                    <button key={s} onClick={() => { setSocket(s); setChecked(false); }}
                      className="px-3 py-2 text-[9px] font-mono font-black border transition-all text-left"
                      style={{
                        clipPath: clip(4),
                        borderColor: socket === s ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.06)",
                        background: socket === s ? "rgba(0,255,65,0.08)" : "transparent",
                        color: socket === s ? "#00ff41" : "rgba(255,255,255,0.3)",
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {socket && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                  <div className="text-[7px] font-mono text-white/15 uppercase tracking-wider">Uyumlu İşlemciler</div>
                  <div className="space-y-1">
                    {compatible.map(cpu => (
                      <div key={cpu} className="flex items-center gap-2 px-3 py-1.5 border border-white/4 bg-white/1" style={{ clipPath: clip(4) }}>
                        <Check className="h-2.5 w-2.5 text-primary/60" />
                        <span className="text-[9px] font-mono text-white/40">{cpu}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-2 border border-primary/15 bg-primary/4" style={{ clipPath: clip(4) }}>
                    <Zap className="h-3 w-3 text-primary/50" />
                    <span className="text-[8px] font-mono text-primary/60">Bu ürün {socket} soketiyle uyumludur!</span>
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
