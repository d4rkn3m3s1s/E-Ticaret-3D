import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HardDrive, Cpu, Monitor } from "lucide-react";

interface MemorySegment {
  label: string;
  used: number;
  total: number;
  color: string;
  icon: typeof HardDrive;
}

const BASE_SEGMENTS: MemorySegment[] = [
  { label: "RAM", used: 14.2, total: 32, color: "#00ff41", icon: Cpu },
  { label: "VRAM", used: 18.4, total: 24, color: "#00d4ff", icon: Monitor },
  { label: "SSD", used: 812, total: 2000, color: "#a78bfa", icon: HardDrive },
];

const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function MemoryUsageBar() {
  const [segments, setSegments] = useState(BASE_SEGMENTS);

  useEffect(() => {
    const id = setInterval(() => {
      setSegments(prev => prev.map(s => ({
        ...s,
        used: Math.max(s.total * 0.3, Math.min(s.total * 0.95, s.used + (Math.random() - 0.5) * (s.total * 0.04))),
      })));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border border-white/8 bg-[#060606] p-4 space-y-3"
      style={{ clipPath: clip(10) }}>
      <div className="flex items-center gap-2">
        <HardDrive className="h-3.5 w-3.5 text-primary" />
        <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">Sistem Belleği</span>
      </div>

      {segments.map(seg => {
        const Icon = seg.icon;
        const pct = (seg.used / seg.total) * 100;
        const unit = seg.total >= 100 ? "GB" : "GB";
        const fmt = (v: number) => v >= 100 ? `${Math.round(v)}` : v.toFixed(1);
        const status = pct > 85 ? "KRİTİK" : pct > 65 ? "YÜKSEK" : "NORMAL";

        return (
          <div key={seg.label} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Icon className="h-2.5 w-2.5" style={{ color: seg.color }} />
                <span className="text-[8px] font-mono text-white/40">{seg.label}</span>
                <span className="text-[6px] font-mono px-1 py-0.5 border uppercase"
                  style={{ color: seg.color, borderColor: `${seg.color}30`, background: `${seg.color}10` }}>{status}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-black font-mono" style={{ color: seg.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {fmt(seg.used)}/{fmt(seg.total)} {unit}
                </span>
                <span className="text-[7px] font-mono text-white/20 ml-1">({Math.round(pct)}%)</span>
              </div>
            </div>

            <div className="h-1.5 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
              <motion.div className="h-full relative"
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                style={{ background: `linear-gradient(90deg, ${seg.color}60, ${seg.color})`, boxShadow: `0 0 6px ${seg.color}40` }}>
                {/* Scanline */}
                <div className="absolute inset-0 opacity-20"
                  style={{ background: "repeating-linear-gradient(90deg,transparent,transparent 4px,rgba(0,0,0,0.3) 4px,rgba(0,0,0,0.3) 8px)" }} />
              </motion.div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
