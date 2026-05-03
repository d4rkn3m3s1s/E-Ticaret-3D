import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, ChevronDown } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const CURRENCIES = [
  { code: "TRY", symbol: "₺", rate: 1, flag: "🇹🇷" },
  { code: "USD", symbol: "$", rate: 0.029, flag: "🇺🇸" },
  { code: "EUR", symbol: "€", rate: 0.027, flag: "🇪🇺" },
  { code: "GBP", symbol: "£", rate: 0.023, flag: "🇬🇧" },
  { code: "SAR", symbol: "﷼", rate: 0.11, flag: "🇸🇦" },
];

interface Props {
  priceInTRY: number;
  className?: string;
}

export function CurrencyConverter({ priceInTRY, className = "" }: Props) {
  const [selected, setSelected] = useState(CURRENCIES[0]);
  const [open, setOpen] = useState(false);

  const converted = (priceInTRY * selected.rate).toFixed(selected.code === "TRY" ? 0 : 2);

  return (
    <div className={`relative ${className}`}>
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-2.5 py-1.5 border border-white/8 bg-white/2 hover:border-white/15 transition-all"
        style={{ clipPath: clip(5) }}>
        <Globe className="h-2.5 w-2.5 text-white/20" />
        <span className="font-mono text-[9px] text-white/40">{selected.flag} {selected.symbol}{Number(converted).toLocaleString()} {selected.code}</span>
        <ChevronDown className={`h-2.5 w-2.5 text-white/15 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            className="absolute top-full left-0 mt-1 w-44 border border-white/10 bg-[#0d0d0d] z-30 overflow-hidden"
            style={{ clipPath: clip(8), boxShadow: "0 20px 60px rgba(0,0,0,0.95)" }}
          >
            {CURRENCIES.map(c => {
              const val = (priceInTRY * c.rate).toFixed(c.code === "TRY" ? 0 : 2);
              return (
                <button key={c.code}
                  onClick={() => { setSelected(c); setOpen(false); }}
                  className="w-full flex items-center justify-between px-3 py-2 hover:bg-white/4 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{c.flag}</span>
                    <span className="text-[8px] font-mono text-white/30">{c.code}</span>
                  </div>
                  <span className="text-[9px] font-mono font-black text-white/50">
                    {c.symbol}{Number(val).toLocaleString()}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
