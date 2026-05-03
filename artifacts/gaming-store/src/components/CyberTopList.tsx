import { motion } from "framer-motion";
import { TrendingUp, Medal, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { Link } from "wouter";

interface TopItem {
  rank: number;
  prevRank?: number;
  name: string;
  emoji: string;
  price: number;
  soldToday: number;
  trend: "up" | "down" | "same";
  badge?: string;
  color?: string;
}

interface CyberTopListProps {
  title?: string;
  items?: TopItem[];
  color?: string;
}

const DEFAULT_ITEMS: TopItem[] = [
  { rank: 1, prevRank: 3, name: "RTX 4090 ASUS ROG STRIX 24GB", emoji: "🎮", price: 59999, soldToday: 47, trend: "up", badge: "🔥 EFSANE", color: "#00ff41" },
  { rank: 2, prevRank: 1, name: "Samsung 990 Pro 4TB NVMe", emoji: "💾", price: 7499, soldToday: 83, trend: "down" },
  { rank: 3, prevRank: 3, name: "Logitech G Pro X 2 Lightspeed", emoji: "🖱️", price: 4299, soldToday: 62, trend: "same", badge: "YENİ" },
  { rank: 4, prevRank: 6, name: "Corsair RM1000x Shift ATX 3.0", emoji: "⚡", price: 6299, soldToday: 38, trend: "up" },
  { rank: 5, prevRank: 4, name: "LG 27GR95QE-B 27\" OLED 240Hz", emoji: "🖥️", price: 18999, soldToday: 24, trend: "down" },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const RANK_COLORS = ["#f59e0b", "#94a3b8", "#a78bfa"];

const TrendIcon = ({ trend }: { trend: "up" | "down" | "same" }) => {
  if (trend === "up") return <ArrowUp className="h-2.5 w-2.5 text-primary" />;
  if (trend === "down") return <ArrowDown className="h-2.5 w-2.5 text-red-400" />;
  return <Minus className="h-2.5 w-2.5 text-white/20" />;
};

export function CyberTopList({ title = "Günün En Çok Satanları", items = DEFAULT_ITEMS, color = "#00ff41" }: CyberTopListProps) {
  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <TrendingUp className="h-3.5 w-3.5" style={{ color }} />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{title}</span>
        <div className="ml-auto flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[6px] font-mono text-white/20">Anlık</span>
        </div>
      </div>

      <div className="divide-y divide-white/4">
        {items.map((item, i) => {
          const rankColor = RANK_COLORS[item.rank - 1] ?? "rgba(255,255,255,0.2)";
          return (
            <motion.div key={item.rank}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}>
              <Link href={`/products/${item.rank}`}>
                <div className="flex items-center gap-3 px-4 py-3 hover:bg-white/2 transition-colors group cursor-pointer">
                  {/* Rank */}
                  <div className="w-6 h-6 flex items-center justify-center border shrink-0"
                    style={{ clipPath: clip(4), borderColor: `${rankColor}40`, background: `${rankColor}10` }}>
                    {item.rank <= 3
                      ? <Medal className="h-3 w-3" style={{ color: rankColor }} />
                      : <span className="text-[7px] font-black font-mono" style={{ color: rankColor }}>{item.rank}</span>}
                  </div>

                  {/* Emoji */}
                  <div className="text-xl shrink-0">{item.emoji}</div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[8px] font-bold text-white/65 group-hover:text-white/85 transition-colors truncate"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</span>
                      {item.badge && (
                        <span className="text-[5px] font-black border px-1 py-px shrink-0"
                          style={{ color, borderColor: `${color}30`, background: `${color}08` }}>{item.badge}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black font-mono text-primary">{item.price.toLocaleString("tr-TR")}₺</span>
                      <span className="text-[6px] font-mono text-white/15">Bugün: {item.soldToday} satış</span>
                    </div>
                  </div>

                  {/* Trend */}
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <TrendIcon trend={item.trend} />
                    {item.prevRank && item.prevRank !== item.rank && (
                      <span className="text-[5px] font-mono text-white/15">#{item.prevRank}</span>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
