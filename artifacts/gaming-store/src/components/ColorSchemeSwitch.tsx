import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Palette } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const THEMES = [
  { id: "cyber-green", label: "Siber Yeşil", primary: "#00ff41", secondary: "#ff2200", accent: "#00aaff" },
  { id: "neon-blue", label: "Neon Mavi", primary: "#00c8ff", secondary: "#ff2200", accent: "#a78bfa" },
  { id: "plasma-purple", label: "Plazma Mor", primary: "#a78bfa", secondary: "#f59e0b", accent: "#00ff41" },
  { id: "fire-red", label: "Ateş Kırmızı", primary: "#ef4444", secondary: "#fbbf24", accent: "#00c8ff" },
  { id: "gold-elite", label: "Altın", primary: "#fbbf24", secondary: "#a78bfa", accent: "#00ff41" },
];

export function ColorSchemeSwitch() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => localStorage.getItem("tg_theme") ?? "cyber-green");

  const apply = (id: string) => {
    const t = THEMES.find(x => x.id === id);
    if (!t) return;
    setActive(id);
    localStorage.setItem("tg_theme", id);
    // Update CSS custom properties on :root
    document.documentElement.style.setProperty("--color-primary-raw", t.primary);
    // Store for reference
    document.documentElement.setAttribute("data-theme", id);
    setOpen(false);
  };

  useEffect(() => {
    apply(active);
  }, []);

  const current = THEMES.find(t => t.id === active) ?? THEMES[0];

  return (
    <div className="fixed bottom-20 left-4 z-[150]">
      <button onClick={() => setOpen(o => !o)}
        className="w-10 h-10 flex items-center justify-center border border-white/15 bg-black/90 backdrop-blur-md hover:border-white/30 transition-all"
        style={{ clipPath: clip(6), boxShadow: `0 0 15px ${current.primary}20` }}
        title="Renk Teması Değiştir">
        <Palette className="h-4 w-4" style={{ color: current.primary }} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: -10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -10, scale: 0.9 }}
            transition={{ type: "spring", damping: 20 }}
            className="absolute bottom-12 left-0 bg-[#0d0d0d] border border-white/12 p-3 space-y-2 min-w-[160px]"
            style={{ clipPath: clip(10) }}
          >
            <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest mb-2 px-1">RENK TEMası</div>
            {THEMES.map(t => (
              <button key={t.id} onClick={() => apply(t.id)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 border transition-all text-left hover:bg-white/3"
                style={{
                  clipPath: clip(5),
                  borderColor: active === t.id ? `${t.primary}50` : "rgba(255,255,255,0.06)",
                  background: active === t.id ? `${t.primary}08` : "transparent",
                }}>
                <div className="w-4 h-4 rounded-full shrink-0"
                  style={{ background: `linear-gradient(135deg,${t.primary},${t.secondary})`, boxShadow: `0 0 6px ${t.primary}60` }} />
                <span className="text-[9px] font-mono font-bold"
                  style={{ color: active === t.id ? t.primary : "rgba(255,255,255,0.4)" }}>
                  {t.label}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
