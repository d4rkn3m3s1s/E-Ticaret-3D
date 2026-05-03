import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, Zap } from "lucide-react";

interface CyberSaleTimerProps {
  endDate?: Date;
  label?: string;
  color?: string;
  discount?: number;
  compact?: boolean;
}

function pad(n: number) { return String(n).padStart(2, "0"); }
const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberSaleTimer({
  endDate = new Date(Date.now() + 2 * 60 * 60 * 1000 + 34 * 60 * 1000 + 17 * 1000),
  label = "Flash İndirim Bitiyor!",
  color = "#ff6b00",
  discount = 40,
  compact = false,
}: CyberSaleTimerProps) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = endDate.getTime() - Date.now();
      if (diff <= 0) { setExpired(true); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft({ h, m, s });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [endDate]);

  if (expired) return null;

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <Clock className="h-3 w-3 shrink-0" style={{ color }} />
        <span className="text-[8px] font-black font-mono" style={{ color }}>
          {pad(timeLeft.h)}:{pad(timeLeft.m)}:{pad(timeLeft.s)}
        </span>
      </div>
    );
  }

  const TimeBlock = ({ val, unit }: { val: number; unit: string }) => (
    <div className="flex flex-col items-center">
      <motion.div key={val}
        initial={{ rotateX: -90, opacity: 0 }}
        animate={{ rotateX: 0, opacity: 1 }}
        className="w-14 h-14 flex items-center justify-center border text-2xl font-black font-mono"
        style={{ clipPath: clip(6), borderColor: `${color}30`, background: `${color}10`, color, fontFamily: "'Barlow Condensed',sans-serif" }}>
        {pad(val)}
      </motion.div>
      <div className="text-[6px] font-mono text-white/20 uppercase mt-1 tracking-widest">{unit}</div>
    </div>
  );

  return (
    <div className="border overflow-hidden" style={{ clipPath: clip(10), borderColor: `${color}25`, background: `${color}05` }}>
      <div className="h-0.5" style={{ background: `linear-gradient(90deg,${color}60,transparent)` }} />
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>
            <Zap className="h-4 w-4" style={{ color }} />
          </motion.div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-wide" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{label}</div>
            {discount > 0 && <div className="text-[7px] font-mono text-white/30">Şu anki indirim: -%{discount}</div>}
          </div>
        </div>

        <div className="flex items-center gap-3 justify-center">
          <TimeBlock val={timeLeft.h} unit="SAAT" />
          <div className="text-2xl font-black pb-4" style={{ color: `${color}50` }}>:</div>
          <TimeBlock val={timeLeft.m} unit="DAKİKA" />
          <div className="text-2xl font-black pb-4" style={{ color: `${color}50` }}>:</div>
          <TimeBlock val={timeLeft.s} unit="SANİYE" />
        </div>
      </div>
    </div>
  );
}
