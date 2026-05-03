import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Keyboard } from "lucide-react";

const ROWS = [
  ["ESC","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12","DEL"],
  ["`","1","2","3","4","5","6","7","8","9","0","-","=","BKSP"],
  ["TAB","Q","W","E","R","T","Y","U","I","O","P","[","]","\\"],
  ["CAPS","A","S","D","F","G","H","J","K","L",";","'","ENTER"],
  ["SHIFT","Z","X","C","V","B","N","M",",",".","/","↑","SHIFT"],
  ["CTRL","WIN","ALT","SPACE","ALT","FN","←","↓","→"],
];

const GAMING_KEYS = new Set(["W","A","S","D","Q","E","R","F","G","C","V","B","SPACE","CTRL","SHIFT","ALT","TAB","ESC","1","2","3","4","5","6","7","8"]);

const COLOR_PROFILES = [
  { name: "Cyberpunk", fn: (k: string) => GAMING_KEYS.has(k) ? "#00ff41" : "#003a10" },
  { name: "Sunset", fn: (k: string) => GAMING_KEYS.has(k) ? "#ff6b00" : "#2a1000" },
  { name: "Ocean", fn: (k: string) => GAMING_KEYS.has(k) ? "#00d4ff" : "#001a2a" },
  { name: "Neon", fn: (_: string, i: number) => `hsl(${(i * 30) % 360},100%,55%)` },
];

export function RGBKeyboardVisualizer() {
  const [profile, setProfile] = useState(0);
  const [wave, setWave] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    if (!animate) return;
    const id = setInterval(() => setWave(w => (w + 1) % 100), 80);
    return () => clearInterval(id);
  }, [animate]);

  const cfg = COLOR_PROFILES[profile];

  return (
    <div className="border border-white/8 bg-[#060606] p-5 overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Keyboard className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            RGB Klavye Profili
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {COLOR_PROFILES.map((p, i) => (
            <button key={p.name} onClick={() => setProfile(i)}
              className="text-[7px] font-mono px-1.5 py-0.5 border transition-all"
              style={{
                borderColor: i === profile ? "#00ff4140" : "rgba(255,255,255,0.08)",
                color: i === profile ? "#00ff41" : "rgba(255,255,255,0.25)",
                background: i === profile ? "#00ff4110" : "transparent",
              }}>
              {p.name}
            </button>
          ))}
          <button onClick={() => setAnimate(a => !a)}
            className="text-[7px] font-mono px-1.5 py-0.5 border border-white/8 text-white/25 hover:text-white/50 transition-colors">
            {animate ? "■" : "▶"}
          </button>
        </div>
      </div>

      {/* Keyboard grid */}
      <div className="space-y-1 overflow-x-auto">
        {ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-0.5">
            {row.map((key, ki) => {
              const globalIdx = ri * 14 + ki;
              const waveVal = (Math.sin((globalIdx - wave) * 0.3) + 1) / 2;
              const isGaming = GAMING_KEYS.has(key);
              const baseColor = cfg.fn(key, globalIdx);
              const brightness = profile === 3 ? 1 : (animate ? 0.4 + waveVal * 0.6 : (isGaming ? 1 : 0.3));
              const isWide = ["BKSP","ENTER","SHIFT","CAPS","TAB","SPACE","CTRL"].includes(key);
              const isMega = key === "SPACE";

              return (
                <motion.div key={`${ri}-${ki}`}
                  className="relative flex items-center justify-center border border-white/8 cursor-pointer select-none shrink-0"
                  style={{
                    width: isMega ? 120 : isWide ? 52 : 28,
                    height: 24,
                    background: `${baseColor}${Math.round(brightness * 40).toString(16).padStart(2,"0")}`,
                    boxShadow: isGaming && brightness > 0.5 ? `0 0 6px ${baseColor}60` : "none",
                    fontSize: key.length > 2 ? 5 : 6,
                    fontFamily: "monospace",
                    fontWeight: "bold",
                    color: isGaming ? baseColor : "rgba(255,255,255,0.2)",
                    transition: "box-shadow 0.15s",
                  }}
                  whileHover={{ scale: 1.15, zIndex: 10 }}
                  whileTap={{ scale: 0.9 }}>
                  {key}
                  {/* Inner glow */}
                  {isGaming && (
                    <div className="absolute inset-0.5 opacity-20 pointer-events-none"
                      style={{ background: `radial-gradient(circle at 50% 30%,${baseColor},transparent 70%)` }} />
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 border border-primary/40" style={{ background: "#00ff4120" }} />
          <span className="text-[7px] font-mono text-white/25">Gaming Tuşlar</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 border border-white/10" style={{ background: "#ffffff05" }} />
          <span className="text-[7px] font-mono text-white/25">Standart Tuşlar</span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[7px] font-mono text-primary/50">RGB Aktif</span>
        </div>
      </div>
    </div>
  );
}
