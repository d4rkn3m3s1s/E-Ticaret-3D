import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, TrendingUp } from "lucide-react";

interface ProductViewCounterProps {
  productId: number;
  baseViews?: number;
  showSpike?: boolean;
}

export function ProductViewCounter({ productId, baseViews = 2341, showSpike = true }: ProductViewCounterProps) {
  const [views, setViews] = useState(baseViews + Math.floor(Math.random() * 200));
  const [recentViews, setRecentViews] = useState(Math.floor(Math.random() * 18) + 5);
  const [spike, setSpike] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      const rand = Math.random();
      if (rand < 0.3) {
        setViews(v => v + 1);
        setRecentViews(v => Math.min(v + 1, 50));
        if (rand < 0.05 && showSpike) {
          setSpike(true);
          setTimeout(() => setSpike(false), 2500);
        }
      }
    }, 4000);
    return () => clearInterval(id);
  }, [showSpike]);

  return (
    <div className="flex items-center gap-3">
      {/* View count */}
      <div className="flex items-center gap-1.5 border border-white/8 px-2.5 py-1.5"
        style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
        <Eye className="h-3 w-3 text-white/30" />
        <motion.span key={views} initial={{ opacity: 0.6, y: -2 }} animate={{ opacity: 1, y: 0 }}
          className="text-[9px] font-black font-mono text-white/50" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          {views.toLocaleString("tr-TR")}
        </motion.span>
        <span className="text-[7px] font-mono text-white/20">görüntülenme</span>
      </div>

      {/* Recent viewers */}
      <div className="flex items-center gap-1.5">
        <div className="flex -space-x-1">
          {Array.from({ length: Math.min(4, recentViews) }).map((_, i) => (
            <div key={i} className="w-4 h-4 rounded-full border border-black/50 flex items-center justify-center text-[6px]"
              style={{ background: ["#00ff41","#00d4ff","#ff6b00","#a78bfa"][i] + "40", zIndex: 4 - i }}>
              {["👤","🎮","💻","🖥️"][i]}
            </div>
          ))}
        </div>
        <span className="text-[8px] font-mono text-white/30">
          <span className="text-primary font-black">{recentViews}</span> kişi şu an bakıyor
        </span>
      </div>

      {/* Spike notification */}
      <AnimatePresence>
        {spike && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 10 }}
            className="flex items-center gap-1 px-2 py-1 bg-primary/10 border border-primary/30 text-[7px] font-mono text-primary">
            <TrendingUp className="h-2.5 w-2.5" />
            Popüler ürün!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
