import { motion } from "framer-motion";
import { Star, ThumbsUp } from "lucide-react";

const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  rating?: number;
  reviewCount?: number;
  breakdown?: Record<number, number>;
}

export function ProductRatingBreakdown({
  rating = 4.7,
  reviewCount = 128,
  breakdown = { 5: 82, 4: 28, 3: 10, 2: 5, 1: 3 },
}: Props) {
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);

  return (
    <div className="flex gap-6 p-5 border border-white/6 bg-[#080808]" style={{ clipPath: clip(12) }}>
      {/* Big score */}
      <div className="flex flex-col items-center justify-center shrink-0 w-24">
        <div className="font-mono font-black text-5xl text-white leading-none">{rating.toFixed(1)}</div>
        <div className="flex items-center gap-0.5 mt-1.5">
          {[1, 2, 3, 4, 5].map(s => (
            <Star key={s} className="h-3 w-3" fill={s <= Math.round(rating) ? "#fbbf24" : "none"} stroke="#fbbf24" strokeWidth={1.5} />
          ))}
        </div>
        <div className="text-[7px] font-mono text-white/20 mt-1">{reviewCount} yorum</div>
        <div className="flex items-center gap-1 mt-2 px-2 py-1 border border-primary/20 bg-primary/5" style={{ clipPath: clip(3) }}>
          <ThumbsUp className="h-2.5 w-2.5 text-primary/60" />
          <span className="text-[7px] font-mono text-primary/60">%94 tavsiye</span>
        </div>
      </div>

      {/* Breakdown bars */}
      <div className="flex-1 space-y-1.5">
        {[5, 4, 3, 2, 1].map(star => {
          const count = breakdown[star] ?? 0;
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={star} className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 w-8 shrink-0">
                <span className="text-[8px] font-mono text-white/30">{star}</span>
                <Star className="h-2 w-2 fill-yellow-400 stroke-yellow-400" strokeWidth={1} />
              </div>
              <div className="flex-1 h-2 bg-white/4 overflow-hidden" style={{ clipPath: clip(1) }}>
                <motion.div className="h-full bg-yellow-400/70"
                  style={{ width: `${pct}%` }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: (5 - star) * 0.1, ease: "easeOut" }}
                />
              </div>
              <div className="w-6 text-right text-[7px] font-mono text-white/20 shrink-0">{count}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
