import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Monitor } from "lucide-react";

interface FPSCounterProps {
  targetFPS?: number;
  resolution?: string;
  gpuName?: string;
}

export function FPSCounter({ targetFPS = 144, resolution = "1440p", gpuName }: FPSCounterProps) {
  const [fps, setFps] = useState(targetFPS);
  const [history, setHistory] = useState<number[]>([]);
  const phase = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      phase.current += 0.15;
      const base = targetFPS;
      const noise = (Math.random() - 0.5) * 20;
      const wave = Math.sin(phase.current) * 15;
      const val = Math.max(30, Math.min(base * 1.1, base + noise + wave));
      setFps(Math.round(val));
      setHistory(h => [...h.slice(-29), Math.round(val)]);
    }, 300);
    return () => clearInterval(id);
  }, [targetFPS]);

  const avg = history.length ? Math.round(history.reduce((s, v) => s + v, 0) / history.length) : fps;
  const min = history.length ? Math.min(...history) : fps;
  const color = fps >= targetFPS * 0.9 ? "#00ff41" : fps >= targetFPS * 0.6 ? "#ff6b00" : "#ef4444";
  const maxH = Math.max(...history, 1);

  return (
    <div className="border border-white/8 bg-[#060606] p-4 overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Monitor className="h-3.5 w-3.5" style={{ color }} />
        <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">FPS Sayacı</span>
        {gpuName && <span className="ml-auto text-[7px] font-mono text-white/20 border border-white/8 px-1.5 py-0.5">{gpuName}</span>}
      </div>

      {/* Big FPS number */}
      <div className="flex items-baseline gap-2 mb-3">
        <motion.span
          key={fps}
          initial={{ scale: 1.1, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-5xl font-black font-mono"
          style={{ color, fontFamily: "'Barlow Condensed',sans-serif", textShadow: `0 0 30px ${color}40` }}>
          {fps}
        </motion.span>
        <div>
          <div className="text-sm font-black text-white/40 font-mono">FPS</div>
          <div className="text-[8px] font-mono text-white/20">{resolution}</div>
        </div>
      </div>

      {/* Frame graph */}
      {history.length > 1 && (
        <div className="flex items-end gap-px h-10 mb-2 bg-black/20 px-0.5 py-0.5">
          {history.map((v, i) => (
            <div key={i} className="flex-1 rounded-sm transition-all"
              style={{
                height: `${(v / maxH) * 100}%`,
                background: v >= targetFPS * 0.9 ? "#00ff41" : v >= targetFPS * 0.6 ? "#ff6b00" : "#ef4444",
                opacity: 0.3 + (i / history.length) * 0.7,
              }} />
          ))}
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-1 border-t border-white/5 pt-2">
        {[
          { label: "Anlık", value: `${fps} FPS`, color },
          { label: "Ort.", value: `${avg} FPS`, color: "rgba(255,255,255,0.5)" },
          { label: "Min", value: `${min} FPS`, color: "rgba(255,255,255,0.3)" },
        ].map(({ label, value, color: c }) => (
          <div key={label} className="text-center">
            <div className="text-[7px] font-mono text-white/20 uppercase">{label}</div>
            <div className="text-[9px] font-black font-mono" style={{ color: c, fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
