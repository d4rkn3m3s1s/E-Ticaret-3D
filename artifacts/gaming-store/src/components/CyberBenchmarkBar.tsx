import { motion } from "framer-motion";
import { Zap, ChevronRight } from "lucide-react";

interface BenchmarkEntry {
  game: string;
  fps: number;
  maxFps: number;
  resolution: string;
  quality: string;
  emoji: string;
}

interface CyberBenchmarkBarProps {
  title?: string;
  entries?: BenchmarkEntry[];
  color?: string;
  gpu?: string;
}

const DEFAULT_ENTRIES: BenchmarkEntry[] = [
  { game: "Cyberpunk 2077", fps: 144, maxFps: 200, resolution: "4K", quality: "Ultra + RT", emoji: "🌆" },
  { game: "Valorant", fps: 400, maxFps: 500, resolution: "1080p", quality: "Max", emoji: "🎯" },
  { game: "GTA VI", fps: 120, maxFps: 160, resolution: "4K", quality: "Ultra", emoji: "🏙️" },
  { game: "Elden Ring", fps: 60, maxFps: 60, resolution: "4K", quality: "Max", emoji: "⚔️" },
  { game: "Flight Sim 2024", fps: 85, maxFps: 120, resolution: "4K", quality: "Ultra", emoji: "✈️" },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberBenchmarkBar({
  title = "RTX 4090 Benchmark Sonuçları",
  entries = DEFAULT_ENTRIES,
  color = "#00ff41",
  gpu = "RTX 4090 24GB",
}: CyberBenchmarkBarProps) {
  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Zap className="h-3.5 w-3.5" style={{ color }} />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{title}</span>
        </div>
        <span className="text-[7px] font-mono border px-2 py-0.5" style={{ color, borderColor: `${color}30`, background: `${color}10` }}>
          {gpu}
        </span>
      </div>

      <div className="p-4 space-y-4">
        {entries.map((entry, i) => {
          const pct = Math.min(100, (entry.fps / entry.maxFps) * 100);
          const fpsColor = entry.fps >= 120 ? "#00ff41" : entry.fps >= 60 ? "#f59e0b" : "#ef4444";

          return (
            <motion.div key={entry.game}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">{entry.emoji}</span>
                  <div>
                    <div className="text-[9px] font-bold text-white/65" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{entry.game}</div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[6px] font-mono text-white/20 border border-white/8 px-1">{entry.resolution}</span>
                      <span className="text-[6px] font-mono text-white/15">{entry.quality}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-xl font-black font-mono" style={{ color: fpsColor, fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {entry.fps}
                    </span>
                    <span className="text-[8px] font-mono text-white/20">FPS</span>
                  </div>
                  <div className="text-[6px] font-mono text-white/15">max {entry.maxFps}</div>
                </div>
              </div>

              <div className="h-1.5 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
                <motion.div className="h-full relative overflow-hidden"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: i * 0.07 + 0.2, duration: 0.6, ease: "easeOut" }}
                  style={{ background: `linear-gradient(90deg, ${fpsColor}50, ${fpsColor})`, boxShadow: `0 0 6px ${fpsColor}30` }}>
                  <motion.div className="absolute inset-y-0 w-6"
                    style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)" }}
                    animate={{ x: ["-24px", "200px"] }}
                    transition={{ delay: i * 0.07 + 0.8, duration: 0.5, repeat: 0 }} />
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
