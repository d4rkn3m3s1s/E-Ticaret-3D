import { motion } from "framer-motion";
import { Star, ThumbsUp } from "lucide-react";

interface RatingBreakdownProps {
  average?: number;
  total?: number;
  distribution?: number[];
  color?: string;
}

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberRatingBreakdown({
  average = 4.7,
  total = 2341,
  distribution = [68, 18, 8, 4, 2],
  color = "#f59e0b",
}: RatingBreakdownProps) {
  const max = Math.max(...distribution);

  return (
    <div className="border border-white/8 bg-[#060606] p-4" style={{ clipPath: clip(10) }}>
      <div className="flex gap-5">
        {/* Big score */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="text-5xl font-black" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
            {average.toFixed(1)}
          </div>
          <div className="flex items-center gap-0.5 my-1">
            {[1, 2, 3, 4, 5].map(s => (
              <Star key={s} className="h-3 w-3" style={{
                fill: s <= Math.round(average) ? color : "transparent",
                color: s <= Math.round(average) ? color : "rgba(255,255,255,0.15)",
              }} />
            ))}
          </div>
          <div className="text-[7px] font-mono text-white/20">{total.toLocaleString("tr-TR")} yorum</div>
        </div>

        {/* Bars */}
        <div className="flex-1 space-y-1.5">
          {distribution.map((pct, i) => {
            const stars = 5 - i;
            return (
              <div key={stars} className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 shrink-0 w-10 justify-end">
                  <Star className="h-2 w-2" style={{ fill: color, color }} />
                  <span className="text-[7px] font-mono text-white/30">{stars}</span>
                </div>
                <div className="flex-1 h-1.5 bg-white/4 overflow-hidden" style={{ clipPath: clip(2) }}>
                  <motion.div className="h-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(pct / max) * 100}%` }}
                    transition={{ delay: i * 0.08, duration: 0.5, ease: "easeOut" }}
                    style={{ background: `linear-gradient(90deg, ${color}60, ${color})` }} />
                </div>
                <span className="text-[7px] font-mono text-white/20 w-6 shrink-0">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Helpful tags */}
      <div className="mt-3 pt-3 border-t border-white/5 flex flex-wrap gap-1.5">
        {["Hızlı kargo", "Kutu açılışı harika", "Değerinde", "Tekrar alırım", "Kaliteli"].map(tag => (
          <div key={tag} className="flex items-center gap-1 px-2 py-0.5 border border-white/8 bg-white/2 text-[7px] font-mono text-white/30 cursor-pointer hover:border-white/15 hover:text-white/50 transition-all"
            style={{ clipPath: clip(3) }}>
            <ThumbsUp className="h-2 w-2" />
            {tag}
          </div>
        ))}
      </div>
    </div>
  );
}
