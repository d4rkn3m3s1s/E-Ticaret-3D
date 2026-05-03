import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Thermometer } from "lucide-react";

interface TemperatureGaugeProps {
  label?: string;
  baseTemp?: number;
  unit?: "C" | "F";
}

export function TemperatureGauge({ label = "CPU", baseTemp = 52, unit = "C" }: TemperatureGaugeProps) {
  const [temp, setTemp] = useState(baseTemp);
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    const id = setInterval(() => {
      const noise = (Math.random() - 0.5) * 8;
      const wave = Math.sin(Date.now() / 5000) * 6;
      const newTemp = Math.max(30, Math.min(100, baseTemp + noise + wave));
      const rounded = Math.round(newTemp);
      setTemp(rounded);
      setHistory(h => [...h.slice(-29), rounded]);
    }, 600);
    return () => clearInterval(id);
  }, [baseTemp]);

  const displayTemp = unit === "F" ? Math.round(temp * 9 / 5 + 32) : temp;
  const pct = ((temp - 30) / 70) * 100;
  const color = temp < 60 ? "#00ff41" : temp < 80 ? "#ff6b00" : "#ef4444";
  const status = temp < 60 ? "SOĞUK" : temp < 75 ? "NORMAL" : temp < 85 ? "SICAK" : "KRİTİK";

  const maxH = Math.max(...history, 1);
  const angle = (pct / 100) * 180 - 90;

  return (
    <div className="border border-white/8 bg-[#060606] p-4"
      style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Thermometer className="h-3.5 w-3.5" style={{ color }} />
          <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest">{label} Sıcaklığı</span>
        </div>
        <span className="text-[7px] font-mono px-1.5 py-0.5 border uppercase"
          style={{ color, borderColor: `${color}30`, background: `${color}10` }}>{status}</span>
      </div>

      {/* Gauge */}
      <div className="flex items-center justify-center my-3 relative">
        <svg width={120} height={70} viewBox="0 0 120 70">
          {/* Background arc */}
          <path d="M 10 65 A 50 50 0 0 1 110 65" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8} strokeLinecap="round" />
          {/* Colored arc */}
          <motion.path d="M 10 65 A 50 50 0 0 1 110 65" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round"
            strokeDasharray={`${pct * 1.57} 157`}
            initial={{ strokeDasharray: "0 157" }}
            animate={{ strokeDasharray: `${pct * 1.57} 157` }}
            transition={{ duration: 0.5, ease: "easeOut" }} />
          {/* Needle */}
          <motion.line x1="60" y1="65" x2="60" y2="20"
            stroke={color} strokeWidth={2} strokeLinecap="round"
            style={{ transformOrigin: "60px 65px" }}
            animate={{ rotate: angle }}
            transition={{ duration: 0.4, ease: "easeOut" }} />
          <circle cx="60" cy="65" r="4" fill={color} />
        </svg>
        <div className="absolute bottom-0 text-center">
          <div className="text-2xl font-black font-mono leading-none" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
            {displayTemp}°{unit}
          </div>
        </div>
      </div>

      {/* Sparkline */}
      {history.length > 1 && (
        <div className="flex items-end gap-px h-6 mt-1">
          {history.map((v, i) => (
            <div key={i} className="flex-1 rounded-sm transition-all"
              style={{
                height: `${((v - 30) / 70) * 100}%`,
                background: v < 60 ? "#00ff41" : v < 80 ? "#ff6b00" : "#ef4444",
                opacity: 0.2 + (i / history.length) * 0.6,
              }} />
          ))}
        </div>
      )}
    </div>
  );
}
