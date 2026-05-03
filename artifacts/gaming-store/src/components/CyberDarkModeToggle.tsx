import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, Monitor } from "lucide-react";

type Theme = "dark" | "darker" | "matrix";

const THEMES: { id: Theme; label: string; icon: typeof Moon; bg: string; accent: string }[] = [
  { id: "dark", label: "Dark", icon: Moon, bg: "#0a0a0a", accent: "#00ff41" },
  { id: "darker", label: "Void", icon: Monitor, bg: "#030303", accent: "#00d4ff" },
  { id: "matrix", label: "Matrix", icon: Sun, bg: "#000800", accent: "#00ff41" },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberDarkModeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const stored = localStorage.getItem("tekden_theme") as Theme;
    if (stored) setTheme(stored);
  }, []);

  const apply = (t: Theme) => {
    setTheme(t);
    localStorage.setItem("tekden_theme", t);
    const root = document.documentElement;
    const cfg = THEMES.find(x => x.id === t)!;
    root.style.setProperty("--bg-base", cfg.bg);
    root.style.setProperty("--color-primary", cfg.accent);
  };

  const current = THEMES.find(t => t.id === theme)!;

  return (
    <div className="flex items-center gap-1 border border-white/8 p-0.5" style={{ clipPath: clip(6) }}>
      {THEMES.map(t => {
        const Icon = t.icon;
        const isActive = theme === t.id;
        return (
          <motion.button key={t.id} onClick={() => apply(t.id)}
            whileTap={{ scale: 0.9 }}
            className="relative flex items-center gap-1 px-2.5 py-1.5 text-[7px] font-black uppercase transition-all"
            style={{
              clipPath: clip(4),
              background: isActive ? `${t.accent}15` : "transparent",
              color: isActive ? t.accent : "rgba(255,255,255,0.25)",
              borderColor: isActive ? `${t.accent}40` : "transparent",
            }}>
            <Icon className="h-2.5 w-2.5" />
            <span>{t.label}</span>
            {isActive && (
              <motion.div layoutId="theme-indicator"
                className="absolute inset-0 border pointer-events-none"
                style={{ clipPath: clip(4), borderColor: `${t.accent}30` }} />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
