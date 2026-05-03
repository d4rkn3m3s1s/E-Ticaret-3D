import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Wifi, Signal } from "lucide-react";

interface LatencyMeterProps {
  latencyMs?: number;
  showHistory?: boolean;
}

export function LatencyMeter({ latencyMs, showHistory = true }: LatencyMeterProps) {
  const [history, setHistory] = useState<number[]>([]);
  const [current, setCurrent] = useState(latencyMs ?? Math.floor(Math.random() * 40) + 8);

  useEffect(() => {
    const gen = () => {
      const jitter = (Math.random() - 0.5) * 12;
      const val = Math.max(4, Math.min(120, (latencyMs ?? 18) + jitter + Math.sin(Date.now() / 3000) * 8));
      setCurrent(Math.round(val));
      setHistory(h => [...h.slice(-19), Math.round(val)]);
    };
    gen();
    const id = setInterval(gen, 800);
    return () => clearInterval(id);
  }, [latencyMs]);

  const quality = current < 20 ? "MÜKEMMEL" : current < 50 ? "İYİ" : current < 100 ? "ORTA" : "YÜKSEK";
  const color = current < 20 ? "#00ff41" : current < 50 ? "#4fc3f7" : current < 100 ? "#ff6b00" : "#ef4444";

  const maxH = Math.max(...history, 1);

  return (
    <div className="border border-white/8 bg-[#060606] p-3 overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Wifi className="h-3 w-3" style={{ color }} />
          <span className="text-[8px] font-mono text-white/40 uppercase">Gecikme</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[7px] font-mono px-1 py-0.5 border uppercase"
            style={{ color, borderColor: `${color}30`, background: `${color}10` }}>{quality}</span>
          <span className="text-base font-black font-mono" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{current}ms</span>
        </div>
      </div>

      {showHistory && history.length > 1 && (
        <div className="flex items-end gap-0.5 h-8">
          {history.map((v, i) => (
            <motion.div key={i}
              className="flex-1 rounded-sm"
              style={{ background: color, opacity: 0.2 + (i / history.length) * 0.8 }}
              initial={{ height: 0 }}
              animate={{ height: `${(v / maxH) * 100}%` }}
              transition={{ duration: 0.3 }} />
          ))}
        </div>
      )}

      <div className="flex justify-between mt-1">
        <div className="flex items-center gap-1">
          <Signal className="h-2 w-2 text-white/20" />
          <span className="text-[6px] font-mono text-white/20">Min: {Math.min(...history)}ms</span>
        </div>
        <span className="text-[6px] font-mono text-white/20">Max: {Math.max(...history)}ms</span>
      </div>
    </div>
  );
}
