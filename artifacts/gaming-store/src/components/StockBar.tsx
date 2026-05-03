import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";

const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  stock: number;
  maxDisplay?: number;
}

export function StockBar({ stock, maxDisplay = 50 }: Props) {
  if (stock <= 0) return null;

  const pct = Math.min(100, (stock / maxDisplay) * 100);
  const isLow = stock <= 10;
  const isCritical = stock <= 5;

  const color = isCritical ? "#ef4444" : isLow ? "#f59e0b" : "#00ff41";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {(isLow || isCritical) && (
            <AlertTriangle className="h-3 w-3" style={{ color }} />
          )}
          <span className="text-[9px] font-mono font-black" style={{ color }}>
            {isCritical ? `⚠ SON ${stock} ADET!` : isLow ? `Sınırlı Stok: ${stock} adet` : `Stokta: ${stock} adet`}
          </span>
        </div>
        {isLow && (
          <span className="text-[7px] font-mono text-white/20 animate-pulse">Hızla tükeniyor</span>
        )}
      </div>
      <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(1) }}>
        <motion.div
          className="h-full"
          style={{ background: color, boxShadow: `0 0 6px ${color}40` }}
          initial={{ width: "100%" }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
