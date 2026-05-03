import { motion } from "framer-motion";
import { TrendingUp, Eye, ShoppingCart, Star, Clock } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  viewCount?: number;
  soldCount?: number;
  rating?: number;
  reviewCount?: number;
  lastSoldAgo?: number;
}

export function ProductQuickStats({ viewCount = 0, soldCount = 0, rating = 0, reviewCount = 0, lastSoldAgo = 5 }: Props) {
  const stats = [
    { icon: Eye, label: "Görüntülenme", value: viewCount > 1000 ? `${(viewCount / 1000).toFixed(1)}k` : String(viewCount), color: "#00c8ff" },
    { icon: ShoppingCart, label: "Bu Ay Satıldı", value: String(soldCount), color: "#00ff41" },
    { icon: Star, label: "Ortalama Puan", value: rating.toFixed(1), color: "#fbbf24" },
    { icon: Clock, label: "Son Satış", value: `${lastSoldAgo}dk`, color: "#a78bfa" },
  ];

  return (
    <div className="grid grid-cols-4 gap-1.5">
      {stats.map(({ icon: Icon, label, value, color }, i) => (
        <motion.div key={label}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="flex flex-col items-center gap-1 p-2 border border-white/5 bg-white/1 text-center group hover:border-white/12 transition-colors"
          style={{ clipPath: clip(5) }}
        >
          <Icon className="h-3 w-3" style={{ color }} />
          <div className="font-mono font-black text-sm leading-none" style={{ color }}>{value}</div>
          <div className="text-[6px] font-mono text-white/15 uppercase tracking-wide leading-tight">{label}</div>
        </motion.div>
      ))}
    </div>
  );
}
