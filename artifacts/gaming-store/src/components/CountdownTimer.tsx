import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  targetDate?: Date;
  durationHours?: number;
  label?: string;
  color?: string;
  onEnd?: () => void;
}

function pad(n: number) { return String(n).padStart(2, "0"); }

export function CountdownTimer({ targetDate, durationHours = 24, label = "Süre Bitiyor", color = "#ef4444", onEnd }: Props) {
  const [secs, setSecs] = useState(() => {
    if (targetDate) return Math.max(0, Math.floor((targetDate.getTime() - Date.now()) / 1000));
    const now = new Date();
    const end = new Date(now);
    end.setHours(now.getHours() + durationHours, 0, 0, 0);
    return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  });

  useEffect(() => {
    if (secs <= 0) { onEnd?.(); return; }
    const t = setInterval(() => setSecs(s => { if (s <= 1) { onEnd?.(); clearInterval(t); return 0; } return s - 1; }), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;

  const Digit = ({ val }: { val: string }) => (
    <div className="relative overflow-hidden w-8 h-9 flex items-center justify-center border border-white/8 bg-black/60"
      style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
      <AnimatePresence mode="popLayout">
        <motion.span key={val} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="font-mono font-black text-lg" style={{ color }}>
          {val}
        </motion.span>
      </AnimatePresence>
    </div>
  );

  const Sep = () => <span className="font-mono font-black text-sm" style={{ color: color + "50" }}>:</span>;

  return (
    <div className="space-y-1">
      {label && <div className="text-[7px] font-mono uppercase tracking-widest" style={{ color: color + "60" }}>{label}</div>}
      <div className="flex items-center gap-1">
        <div className="flex gap-0.5"><Digit val={pad(h)[0]} /><Digit val={pad(h)[1]} /></div>
        <Sep />
        <div className="flex gap-0.5"><Digit val={pad(m)[0]} /><Digit val={pad(m)[1]} /></div>
        <Sep />
        <div className="flex gap-0.5"><Digit val={pad(s)[0]} /><Digit val={pad(s)[1]} /></div>
      </div>
    </div>
  );
}
