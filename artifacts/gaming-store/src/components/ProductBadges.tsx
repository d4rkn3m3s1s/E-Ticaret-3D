import { motion } from "framer-motion";
import { ShieldCheck, Truck, RotateCcw, Zap, Award, Star } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const BADGES = [
  { icon: ShieldCheck, label: "2 Yıl Garanti", color: "#00ff41" },
  { icon: Truck, label: "Ücretsiz Kargo", color: "#00c8ff" },
  { icon: RotateCcw, label: "14 Gün İade", color: "#a78bfa" },
  { icon: Zap, label: "Hızlı Teslimat", color: "#fbbf24" },
  { icon: Award, label: "Orijinal Ürün", color: "#34d399" },
  { icon: Star, label: "Puan Kazan", color: "#f97316" },
];

interface Props {
  variant?: "row" | "grid";
}

export function ProductBadges({ variant = "row" }: Props) {
  const cls = variant === "grid"
    ? "grid grid-cols-3 gap-2"
    : "flex flex-wrap gap-2";

  return (
    <div className={cls}>
      {BADGES.map(({ icon: Icon, label, color }, i) => (
        <motion.div key={label}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/5 bg-white/1 hover:border-white/10 transition-all"
          style={{ clipPath: clip(5) }}>
          <Icon className="h-3 w-3 shrink-0" style={{ color }} />
          <span className="text-[8px] font-mono text-white/30">{label}</span>
        </motion.div>
      ))}
    </div>
  );
}
