import { useState, useEffect } from "react";
import { Zap } from "lucide-react";

export function ShippingCountdown() {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calcTime = () => {
      const now = new Date();
      const cutoff = new Date();
      cutoff.setHours(17, 0, 0, 0);
      if (now >= cutoff) cutoff.setDate(cutoff.getDate() + 1);
      const diff = cutoff.getTime() - now.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft({ hours: h, minutes: m, seconds: s });
    };
    calcTime();
    const id = setInterval(calcTime, 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-2 px-3 py-2 border border-primary/20 bg-primary/5"
      style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
      <Zap className="h-3 w-3 text-primary shrink-0" />
      <div>
        <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest block">Aynı Gün Kargo için son</span>
        <span className="font-mono font-black text-sm text-primary" style={{ textShadow: "0 0 12px rgba(0,255,65,0.5)" }}>
          {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
        </span>
      </div>
    </div>
  );
}
