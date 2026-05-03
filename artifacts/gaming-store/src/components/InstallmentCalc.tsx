import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, ChevronDown, Check } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function fmt(n: number) { return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

const BANKS = [
  { name: "Ziraat Bankası", rates: { 3: 0, 6: 0.019, 9: 0.023, 12: 0.028 }, color: "#ef4444" },
  { name: "Garanti BBVA", rates: { 3: 0, 6: 0.021, 9: 0.025, 12: 0.031 }, color: "#00aaff" },
  { name: "İş Bankası", rates: { 3: 0, 6: 0.018, 9: 0.022, 12: 0.027 }, color: "#1a56db" },
  { name: "YapıKredi", rates: { 3: 0, 6: 0.022, 9: 0.026, 12: 0.032 }, color: "#f59e0b" },
];

const TERMS = [3, 6, 9, 12] as const;

interface Props {
  price: number;
}

export function InstallmentCalc({ price }: Props) {
  const [open, setOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState(0);
  const [selectedTerm, setSelectedTerm] = useState<3 | 6 | 9 | 12>(12);

  const bank = BANKS[selectedBank];
  const rate = bank.rates[selectedTerm];
  const monthly = price * (rate > 0 ? (rate * Math.pow(1 + rate, selectedTerm)) / (Math.pow(1 + rate, selectedTerm) - 1) : 1 / selectedTerm);
  const total = monthly * selectedTerm;

  return (
    <div className="border border-white/8 bg-[#0a0a0a] overflow-hidden" style={{ clipPath: clip(10) }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/2 transition-colors text-left"
      >
        <CreditCard className="h-4 w-4 text-primary/60 shrink-0" />
        <div className="flex-1">
          <div className="text-xs font-bold text-white/60">Taksit Seçenekleri</div>
          <div className="text-[9px] font-mono text-white/25">3'ten 12 taksite kadar · Faizsiz 3 taksit</div>
        </div>
        <ChevronDown className={`h-4 w-4 text-white/20 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/6"
          >
            <div className="p-4 space-y-4">
              {/* Bank selector */}
              <div>
                <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider mb-2">Banka Seç</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {BANKS.map((b, i) => (
                    <button key={b.name} onClick={() => setSelectedBank(i)}
                      className="flex items-center gap-1.5 px-2.5 py-2 border text-[9px] font-bold transition-all"
                      style={{
                        clipPath: clip(5),
                        borderColor: selectedBank === i ? `${b.color}50` : "rgba(255,255,255,0.08)",
                        background: selectedBank === i ? `${b.color}10` : "transparent",
                        color: selectedBank === i ? b.color : "rgba(255,255,255,0.35)",
                      }}>
                      {selectedBank === i && <Check className="h-2.5 w-2.5 shrink-0" />}
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Term selector */}
              <div>
                <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider mb-2">Taksit Sayısı</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {TERMS.map(t => {
                    const r = bank.rates[t];
                    return (
                      <button key={t} onClick={() => setSelectedTerm(t)}
                        className="py-2 text-center border transition-all"
                        style={{
                          clipPath: clip(4),
                          borderColor: selectedTerm === t ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.08)",
                          background: selectedTerm === t ? "rgba(0,255,65,0.08)" : "transparent",
                        }}>
                        <div className="font-mono font-black text-sm" style={{ color: selectedTerm === t ? "#00ff41" : "rgba(255,255,255,0.5)" }}>{t}x</div>
                        <div className="text-[7px] font-mono" style={{ color: r === 0 ? "#00ff41" : "rgba(255,255,255,0.2)" }}>
                          {r === 0 ? "Faizsiz" : `%${(r * 100).toFixed(1)}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Result */}
              <div className="flex items-center gap-3 p-3 border border-primary/20 bg-primary/4" style={{ clipPath: clip(8) }}>
                <div className="flex-1">
                  <div className="text-[8px] font-mono text-white/25 mb-0.5">Aylık Taksit</div>
                  <div className="font-mono font-black text-xl text-primary">{fmt(monthly)}₺</div>
                  <div className="text-[8px] font-mono text-white/20 mt-0.5">
                    {selectedTerm} × {fmt(monthly)}₺
                    {rate > 0 && <span className="text-white/15 ml-1">(Toplam: {fmt(total)}₺)</span>}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-[7px] font-mono text-white/15 mb-0.5">Banka</div>
                  <div className="font-bold text-xs" style={{ color: bank.color }}>{bank.name}</div>
                  {rate === 0 && (
                    <div className="text-[7px] font-mono text-primary mt-0.5">✓ Faizsiz</div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
