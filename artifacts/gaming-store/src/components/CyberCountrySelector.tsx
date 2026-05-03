import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, ChevronDown, Check } from "lucide-react";

const REGIONS = [
  { code: "TR", flag: "🇹🇷", label: "Türkiye", currency: "₺", shipping: "Ücretsiz Kargo" },
  { code: "DE", flag: "🇩🇪", label: "Germany", currency: "€", shipping: "Free Shipping" },
  { code: "US", flag: "🇺🇸", label: "United States", currency: "$", shipping: "Free Shipping" },
  { code: "GB", flag: "🇬🇧", label: "United Kingdom", currency: "£", shipping: "Free Shipping" },
  { code: "NL", flag: "🇳🇱", label: "Netherlands", currency: "€", shipping: "Free Shipping" },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberCountrySelector() {
  const [selected, setSelected] = useState(REGIONS[0]);
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/8 bg-[#060606] hover:border-white/15 transition-all text-[8px] font-mono text-white/35 hover:text-white/60"
        style={{ clipPath: clip(5) }}>
        <span className="text-sm">{selected.flag}</span>
        <Globe className="h-2.5 w-2.5" />
        <span>{selected.code}</span>
        <ChevronDown className={`h-2.5 w-2.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }}
              className="absolute top-full mt-1.5 right-0 w-52 border border-white/10 bg-[#070707] z-50 shadow-xl overflow-hidden"
              style={{ clipPath: clip(8) }}>
              <div className="h-0.5 bg-primary/30" />
              <div className="py-1">
                {REGIONS.map(region => (
                  <button key={region.code} onClick={() => { setSelected(region); setOpen(false); }}
                    className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-white/4 transition-colors">
                    <span className="text-base shrink-0">{region.flag}</span>
                    <div className="flex-1 text-left">
                      <div className="text-[8px] font-bold text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{region.label}</div>
                      <div className="text-[7px] font-mono text-white/20">{region.currency} · {region.shipping}</div>
                    </div>
                    {selected.code === region.code && <Check className="h-3 w-3 text-primary shrink-0" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
