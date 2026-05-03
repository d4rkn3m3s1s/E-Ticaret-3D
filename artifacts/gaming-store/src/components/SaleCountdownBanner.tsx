import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Zap, Clock } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  title?: string;
  subtitle?: string;
  endDate?: Date;
  badge?: string;
  color?: string;
}

function padZ(n: number) {
  return String(n).padStart(2, "0");
}

export function SaleCountdownBanner({ title = "FLAŞ SATIŞ", subtitle = "Süre dolmadan yakala!", endDate, badge = "HOT", color = "#ff2200" }: Props) {
  const target = endDate ?? new Date(Date.now() + 6 * 3600 * 1000 + 23 * 60 * 1000 + 45 * 1000);
  const [remaining, setRemaining] = useState(Math.max(0, target.getTime() - Date.now()));

  useEffect(() => {
    const t = setInterval(() => setRemaining(r => Math.max(0, r - 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(remaining / 3600000);
  const m = Math.floor((remaining % 3600000) / 60000);
  const s = Math.floor((remaining % 60000) / 1000);

  return (
    <div className="relative border overflow-hidden" style={{ clipPath: clip(12), borderColor: `${color}25`, background: `${color}06` }}>
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 0 50%, ${color}08, transparent 60%)` }} />
      <div className="relative flex items-center gap-4 px-5 py-4">
        <div className="flex items-center gap-2 shrink-0">
          <div className="p-2 border" style={{ clipPath: clip(5), borderColor: `${color}30`, background: `${color}10` }}>
            <Zap className="h-4 w-4" style={{ color }} fill="currentColor" />
          </div>
          <div>
            <div className="text-[7px] font-mono font-black uppercase tracking-widest" style={{ color }}>{badge}</div>
            <div className="font-mono font-black text-sm text-white/70 leading-tight">{title}</div>
            <div className="text-[8px] font-mono text-white/20">{subtitle}</div>
          </div>
        </div>

        <div className="flex-1" />

        {remaining > 0 ? (
          <div className="flex items-center gap-2 shrink-0">
            <Clock className="h-3 w-3 text-white/15" />
            {[{ v: h, l: "SA" }, { v: m, l: "DK" }, { v: s, l: "SN" }].map(({ v, l }, i) => (
              <div key={l} className="flex items-center gap-1">
                {i > 0 && <span className="font-mono text-white/15 text-sm">:</span>}
                <div className="flex flex-col items-center border px-2 py-1"
                  style={{ clipPath: clip(4), borderColor: `${color}25`, background: `${color}08` }}>
                  <motion.span
                    key={v}
                    initial={{ y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="font-mono font-black text-lg leading-none" style={{ color }}>
                    {padZ(v)}
                  </motion.span>
                  <span className="text-[5px] font-mono text-white/15">{l}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-[9px] font-mono font-black text-white/20 uppercase tracking-wider">SATIŞ BITTI</div>
        )}
      </div>
    </div>
  );
}
