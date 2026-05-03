import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Palette } from "lucide-react";

const THEMES = [
  { id: "green", label: "Neon Yeşil", primary: "#00ff41", secondary: "#ff2200" },
  { id: "cyan", label: "Cyber Cyan", primary: "#00e5ff", secondary: "#ff6b00" },
  { id: "purple", label: "Ultra Violet", primary: "#a855f7", secondary: "#f59e0b" },
  { id: "red", label: "Kanlı Kırmızı", primary: "#ff2200", secondary: "#00ff41" },
  { id: "gold", label: "Altın", primary: "#f59e0b", secondary: "#a855f7" },
  { id: "white", label: "Kutup Beyazı", primary: "#e5e7eb", secondary: "#6366f1" },
];

const STORAGE_KEY = "tekden_theme";
const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function ThemeColorPicker() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>("green");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) applyTheme(saved, false);
  }, []);

  function applyTheme(id: string, save = true) {
    const t = THEMES.find(t => t.id === id) ?? THEMES[0];
    document.documentElement.style.setProperty("--color-primary", t.primary);
    document.documentElement.style.setProperty("--color-secondary", t.secondary);
    setCurrent(id);
    if (save) localStorage.setItem(STORAGE_KEY, id);
  }

  const activePrimary = THEMES.find(t => t.id === current)?.primary ?? "#00ff41";

  return (
    <div className="relative">
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/10 bg-[#0d0d0d]/80 backdrop-blur-xl transition-all hover:border-white/20"
        style={{ clipPath: clip(5) }}
        title="Tema Rengi"
      >
        <Palette className="h-3 w-3" style={{ color: activePrimary }} />
        <span className="text-[7px] font-mono text-white/20 hidden sm:block">TEMA</span>
      </motion.button>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="absolute bottom-full left-0 mb-2 p-2 border border-white/10 bg-[#0d0d0d]/97 backdrop-blur-xl z-50 w-40"
          style={{ clipPath: clip(8), boxShadow: "0 20px 60px rgba(0,0,0,0.95)" }}
        >
          <div className="text-[6px] font-mono text-white/10 uppercase tracking-widest mb-1.5 px-1">RENK TEMASI</div>
          {THEMES.map(t => (
            <button key={t.id} onClick={() => { applyTheme(t.id); setOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1.5 hover:bg-white/4 transition-colors text-left"
              style={{ clipPath: clip(4) }}>
              <div className="w-4 h-4 border shrink-0"
                style={{ clipPath: clip(3), borderColor: `${t.primary}60`, background: `${t.primary}25` }} />
              <span className="text-[8px] font-mono font-black" style={{ color: current === t.id ? t.primary : "rgba(255,255,255,0.3)" }}>
                {t.label}
              </span>
              {current === t.id && <div className="ml-auto w-1 h-1 rounded-full" style={{ background: t.primary }} />}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
