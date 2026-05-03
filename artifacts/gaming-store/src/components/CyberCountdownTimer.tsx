import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CyberCountdownTimerProps {
  targetDate: Date;
  label?: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}

function pad(n: number) { return String(n).padStart(2, "0"); }

export function CyberCountdownTimer({ targetDate, label = "Kampanya Bitiyor", color = "#00ff41", size = "md" }: CyberCountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, targetDate.getTime() - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft({ d, h, m, s });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const sizes = {
    sm: { digit: "text-xl", label: "text-[6px]", unit: "text-[7px]", gap: "gap-1" },
    md: { digit: "text-3xl", label: "text-[7px]", unit: "text-[8px]", gap: "gap-2" },
    lg: { digit: "text-5xl", label: "text-[8px]", unit: "text-[9px]", gap: "gap-3" },
  };
  const sz = sizes[size];

  const units = [
    { value: timeLeft.d, label: "GÜN" },
    { value: timeLeft.h, label: "SAAT" },
    { value: timeLeft.m, label: "DAK" },
    { value: timeLeft.s, label: "SAN" },
  ];

  return (
    <div className="inline-flex flex-col items-center gap-2">
      {label && (
        <div className="flex items-center gap-1.5">
          <div className="h-px flex-1 w-8" style={{ background: color, opacity: 0.3 }} />
          <span className={`${sz.label} font-mono uppercase tracking-widest`} style={{ color, opacity: 0.6 }}>{label}</span>
          <div className="h-px flex-1 w-8" style={{ background: color, opacity: 0.3 }} />
        </div>
      )}
      <div className={`flex items-end ${sz.gap}`}>
        {units.map(({ value, label: unitLabel }, i) => (
          <div key={unitLabel} className="flex items-end gap-0.5">
            <div className="flex flex-col items-center">
              <div className="relative overflow-hidden border"
                style={{
                  borderColor: `${color}30`,
                  background: `${color}08`,
                  clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                  padding: size === "lg" ? "8px 14px" : size === "md" ? "6px 10px" : "4px 8px",
                }}>
                {/* Scanline */}
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.08) 2px,rgba(0,0,0,0.08) 4px)" }} />
                {/* Glow */}
                <div className="absolute inset-0 pointer-events-none rounded"
                  style={{ boxShadow: `inset 0 0 20px ${color}10` }} />
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={value}
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 10, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`${sz.digit} font-black font-mono relative z-10 tabular-nums`}
                    style={{ color, fontFamily: "'Barlow Condensed',sans-serif", textShadow: `0 0 20px ${color}60` }}>
                    {pad(value)}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className={`${sz.unit} font-mono mt-1`} style={{ color, opacity: 0.4 }}>{unitLabel}</span>
            </div>
            {i < 3 && (
              <motion.span
                className={`${sz.digit} font-black font-mono pb-5`}
                style={{ color, opacity: 0.5 }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1, repeat: Infinity }}>
                :
              </motion.span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
