import { motion } from "framer-motion";
import { Tag, TrendingDown, TrendingUp } from "lucide-react";

interface CyberPriceTagProps {
  price: number;
  oldPrice?: number;
  currency?: string;
  size?: "sm" | "md" | "lg";
  trend?: "up" | "down" | "stable";
  label?: string;
  animated?: boolean;
}

const SIZES = {
  sm: { price: "text-xl", label: "text-[7px]", old: "text-xs" },
  md: { price: "text-3xl", label: "text-[8px]", old: "text-sm" },
  lg: { price: "text-5xl", label: "text-[9px]", old: "text-base" },
};

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberPriceTag({
  price,
  oldPrice,
  currency = "₺",
  size = "md",
  trend,
  label,
  animated = true,
}: CyberPriceTagProps) {
  const discount = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const sz = SIZES[size];
  const color = trend === "down" ? "#00ff41" : trend === "up" ? "#ef4444" : "#00d4ff";

  return (
    <div className="inline-flex flex-col gap-0.5">
      {label && (
        <span className={`${sz.label} font-mono text-white/25 uppercase tracking-widest`}>{label}</span>
      )}

      <div className="flex items-baseline gap-2 flex-wrap">
        {animated ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 16 }}
            className={`font-black ${sz.price} leading-none`}
            style={{ color, fontFamily: "'Barlow Condensed',sans-serif", textShadow: `0 0 20px ${color}30` }}>
            {price.toLocaleString("tr-TR")}{currency}
          </motion.div>
        ) : (
          <div className={`font-black ${sz.price} leading-none`}
            style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
            {price.toLocaleString("tr-TR")}{currency}
          </div>
        )}

        {oldPrice && (
          <div className="flex items-center gap-1.5">
            <span className={`${sz.old} font-mono text-white/20 line-through`}>
              {oldPrice.toLocaleString("tr-TR")}{currency}
            </span>
            {discount > 0 && (
              <span className="text-[7px] font-black border px-1.5 py-0.5"
                style={{ clipPath: clip(3), color: "#00ff41", borderColor: "rgba(0,255,65,0.3)", background: "rgba(0,255,65,0.08)", fontFamily: "'Barlow Condensed',sans-serif" }}>
                -%{discount}
              </span>
            )}
          </div>
        )}

        {trend && (
          <div className="flex items-center gap-0.5">
            {trend === "down" && <TrendingDown className="h-3.5 w-3.5 text-primary" />}
            {trend === "up" && <TrendingUp className="h-3.5 w-3.5 text-red-400" />}
            {trend === "stable" && <Tag className="h-3.5 w-3.5 text-sky-400" />}
          </div>
        )}
      </div>
    </div>
  );
}
