import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface CyberCountdownProps {
  targetDate?: Date;
  label?: string;
  color?: string;
  onEnd?: () => void;
}

function pad(n: number) { return String(Math.max(0, n)).padStart(2, "0"); }
const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberCountdown({
  targetDate = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
  label = "Büyük Yaz İndirimi Başlıyor",
  color = "#ff6b00",
  onEnd,
}: CyberCountdownProps) {
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = targetDate.getTime() - Date.now();
      if (diff <= 0) { setEnded(true); onEnd?.(); return; }
      setTime({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (ended) return null;

  const units = [
    { val: time.d, label: "GÜN" },
    { val: time.h, label: "SAAT" },
    { val: time.m, label: "DAK" },
    { val: time.s, label: "SAN" },
  ];

  return (
    <div className="border overflow-hidden" style={{ clipPath: clip(10), borderColor: `${color}20`, background: `linear-gradient(135deg, ${color}06, transparent)` }}>
      <div className="h-0.5" style={{ background: `linear-gradient(90deg, ${color}80, transparent)` }} />
      <div className="px-5 py-4">
        <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-3 text-center">{label}</div>
        <div className="flex items-center justify-center gap-2">
          {units.map(({ val, label: ul }, i) => (
            <div key={ul} className="flex items-center gap-2">
              <div className="flex flex-col items-center">
                <motion.div key={val}
                  initial={{ y: -6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className="w-12 h-12 flex items-center justify-center text-2xl font-black font-mono border"
                  style={{ clipPath: clip(5), borderColor: `${color}30`, background: `${color}0a`, color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {pad(val)}
                </motion.div>
                <div className="text-[5px] font-mono text-white/20 mt-1 uppercase tracking-wider">{ul}</div>
              </div>
              {i < units.length - 1 && (
                <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1, repeat: Infinity }}
                  className="text-xl font-black pb-4" style={{ color: `${color}40` }}>:</motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
