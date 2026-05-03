import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Package, TrendingDown } from "lucide-react";

interface CyberStockAlertProps {
  stock?: number;
  total?: number;
  color?: string;
  animated?: boolean;
}

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberStockAlert({ stock = 7, total = 50, color = "#ff6b00", animated = true }: CyberStockAlertProps) {
  const [currentStock, setCurrentStock] = useState(stock);
  const pct = (currentStock / total) * 100;
  const isCritical = pct < 15;
  const isLow = pct < 35;

  useEffect(() => {
    if (!animated) return;
    const id = setInterval(() => {
      if (Math.random() < 0.15) {
        setCurrentStock(s => Math.max(0, s - 1));
      }
    }, 8000);
    return () => clearInterval(id);
  }, [animated]);

  const statusColor = isCritical ? "#ef4444" : isLow ? "#ff6b00" : "#00ff41";
  const statusLabel = isCritical ? "KRİTİK STOK" : isLow ? "DÜŞÜK STOK" : "STOKTA";

  if (!isLow && !isCritical) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="border overflow-hidden"
      style={{ clipPath: clip(8), borderColor: `${statusColor}30`, background: `${statusColor}06` }}>

      <div className="h-0.5" style={{ background: `linear-gradient(90deg,${statusColor},transparent)` }} />

      <div className="px-3 py-2.5">
        <div className="flex items-center gap-2 mb-2">
          <motion.div
            animate={isCritical ? { opacity: [1, 0.3, 1] } : {}}
            transition={{ duration: 0.7, repeat: Infinity }}>
            <AlertTriangle className="h-3.5 w-3.5" style={{ color: statusColor }} />
          </motion.div>
          <span className="text-[8px] font-black uppercase tracking-widest" style={{ color: statusColor }}>{statusLabel}</span>
          <div className="ml-auto flex items-center gap-1">
            <Package className="h-2.5 w-2.5 text-white/20" />
            <span className="text-[9px] font-black font-mono" style={{ color: statusColor }}>{currentStock}</span>
            <span className="text-[7px] font-mono text-white/20">/ {total} adet</span>
          </div>
        </div>

        {/* Stock bar */}
        <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
          <motion.div className="h-full"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5 }}
            style={{ background: `linear-gradient(90deg, ${statusColor}60, ${statusColor})`, boxShadow: `0 0 6px ${statusColor}40` }} />
        </div>

        {isCritical && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1.5 mt-1.5">
            <TrendingDown className="h-2.5 w-2.5 text-red-400" />
            <span className="text-[7px] font-mono text-red-400/70">Bu ürün hızla tükeniyor — Son {currentStock} adet!</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
