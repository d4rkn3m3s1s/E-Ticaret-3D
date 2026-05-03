import { motion } from "framer-motion";
import { Flame, TrendingUp, Eye, ShoppingCart } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  views: number;
  sales: number;
  wishlistCount: number;
  hotnessScore?: number;
}

function HotnessFire({ score }: { score: number }) {
  const flames = Math.min(5, Math.max(1, Math.ceil(score / 20)));
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Flame key={i} className="h-3 w-3 transition-colors"
          style={{ color: i < flames ? (score >= 80 ? "#ff2200" : "#f97316") : "rgba(255,255,255,0.08)" }} />
      ))}
    </div>
  );
}

export function ProductHotness({ views, sales, wishlistCount, hotnessScore }: Props) {
  const score = hotnessScore ?? Math.min(100, Math.floor((views / 100) + (sales * 2) + (wishlistCount * 0.5)));

  return (
    <div className="border border-orange-500/15 bg-orange-500/4 p-3 space-y-2" style={{ clipPath: clip(8) }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Flame className="h-3.5 w-3.5 text-orange-400" />
          <span className="text-[8px] font-mono font-black text-orange-400/70 uppercase tracking-wider">TREND ÜRÜN</span>
        </div>
        <HotnessFire score={score} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: Eye, val: views.toLocaleString(), label: "Görüntüleme", color: "#00c8ff" },
          { icon: ShoppingCart, val: sales.toLocaleString(), label: "Satış", color: "#00ff41" },
          { icon: TrendingUp, val: wishlistCount.toLocaleString(), label: "Favorileyen", color: "#f97316" },
        ].map(m => (
          <div key={m.label} className="text-center">
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <m.icon className="h-2.5 w-2.5" style={{ color: m.color }} />
              <span className="font-mono font-black text-[9px]" style={{ color: m.color }}>{m.val}</span>
            </div>
            <div className="text-[6px] font-mono text-white/15 uppercase">{m.label}</div>
          </div>
        ))}
      </div>
      <div className="h-1 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
        <motion.div className="h-full"
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{ background: "linear-gradient(90deg, #f97316, #ff2200)", boxShadow: "0 0 6px rgba(249,115,22,0.6)" }} />
      </div>
    </div>
  );
}
