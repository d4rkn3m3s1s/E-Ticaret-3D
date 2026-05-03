import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, ShoppingCart, Star, Flame, Package, Eye } from "lucide-react";
import { Link } from "wouter";

interface TopSeller {
  rank: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  sold: number;
  rating: number;
  emoji: string;
  color: string;
  trend: "hot" | "rising" | "stable" | "falling";
}

const SELLERS: TopSeller[] = [
  { rank: 1, name: "RTX 4090 ASUS ROG STRIX", category: "Ekran Kartı", price: 59999, oldPrice: 69999, sold: 847, rating: 4.9, emoji: "🔥", color: "#00ff41", trend: "hot" },
  { rank: 2, name: "Ryzen 9 7950X3D", category: "İşlemci", price: 28999, sold: 612, rating: 4.8, emoji: "⚡", color: "#00d4ff", trend: "hot" },
  { rank: 3, name: "Samsung 990 Pro 2TB", category: "SSD", price: 4999, oldPrice: 5999, sold: 1243, rating: 4.7, emoji: "💾", color: "#a78bfa", trend: "rising" },
  { rank: 4, name: "Corsair Vengeance DDR5-6400 64GB", category: "RAM", price: 8999, sold: 534, rating: 4.6, emoji: "🧩", color: "#f59e0b", trend: "rising" },
  { rank: 5, name: "ASUS ROG Swift OLED 27\" QHD", category: "Monitör", price: 24999, sold: 389, rating: 4.9, emoji: "🖥️", color: "#ec4899", trend: "stable" },
  { rank: 6, name: "ARCTIC Liquid Freezer III 360", category: "Soğutma", price: 3499, oldPrice: 3999, sold: 723, rating: 4.7, emoji: "❄️", color: "#34d399", trend: "stable" },
  { rank: 7, name: "ASUS ROG Maximus Z790 Hero", category: "Anakart", price: 14999, sold: 312, rating: 4.8, emoji: "🛡️", color: "#f97316", trend: "rising" },
  { rank: 8, name: "Logitech G Pro X Superlight 2", category: "Mouse", price: 3799, sold: 956, rating: 4.9, emoji: "🖱️", color: "#06b6d4", trend: "hot" },
];

const TREND_MAP = {
  hot: { label: "🔥 HOT", color: "#ef4444" },
  rising: { label: "↑ YÜKSELİYOR", color: "#00ff41" },
  stable: { label: "→ STABIL", color: "rgba(255,255,255,0.3)" },
  falling: { label: "↓ DÜŞÜYOR", color: "#f97316" },
};

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const PERIODS = ["Bugün", "Bu Hafta", "Bu Ay"];

export function CyberTopSellers() {
  const [period, setPeriod] = useState("Bu Hafta");
  const [hoveredRank, setHoveredRank] = useState<number | null>(null);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>En Çok Satanlar</span>
        </div>
        <div className="flex gap-1">
          {PERIODS.map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-2 py-0.5 text-[6px] font-black uppercase transition-all"
              style={{
                clipPath: clip(3),
                background: period === p ? "rgba(0,255,65,0.1)" : "transparent",
                border: `1px solid ${period === p ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.06)"}`,
                color: period === p ? "#00ff41" : "rgba(255,255,255,0.2)",
                fontFamily: "'Barlow Condensed',sans-serif",
              }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-white/4">
        <AnimatePresence>
          {SELLERS.map((item, i) => {
            const discount = item.oldPrice ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100) : 0;
            const trend = TREND_MAP[item.trend];
            return (
              <motion.div key={item.rank}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onHoverStart={() => setHoveredRank(item.rank)}
                onHoverEnd={() => setHoveredRank(null)}
                className="flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors"
                style={{ background: hoveredRank === item.rank ? "rgba(255,255,255,0.02)" : "transparent" }}>

                {/* Rank */}
                <div className="w-6 text-center shrink-0">
                  {item.rank <= 3 ? (
                    <div className="text-sm">{["🥇","🥈","🥉"][item.rank - 1]}</div>
                  ) : (
                    <span className="text-[9px] font-black font-mono text-white/20"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>#{item.rank}</span>
                  )}
                </div>

                {/* Emoji */}
                <div className="text-xl shrink-0">{item.emoji}</div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="text-[8px] font-bold text-white/65 truncate"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[6px] font-mono text-white/20">{item.category}</span>
                    <div className="w-px h-2 bg-white/10" />
                    <div className="flex items-center gap-0.5">
                      <Star className="h-2 w-2 text-yellow-400" style={{ fill: "#fbbf24" }} />
                      <span className="text-[6px] font-mono text-white/30">{item.rating}</span>
                    </div>
                    <div className="w-px h-2 bg-white/10" />
                    <span className="text-[6px] font-mono" style={{ color: trend.color }}>{trend.label}</span>
                  </div>
                </div>

                {/* Price + sold */}
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1.5 justify-end">
                    <div className="text-[9px] font-black font-mono" style={{ color: item.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {item.price.toLocaleString("tr-TR")}₺
                    </div>
                    {discount > 0 && (
                      <span className="text-[6px] font-black border border-primary/30 bg-primary/6 text-primary px-1 py-px"
                        style={{ clipPath: clip(2) }}>-%{discount}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 justify-end mt-0.5">
                    <Package className="h-2 w-2 text-white/15" />
                    <span className="text-[6px] font-mono text-white/20">{item.sold} satış</span>
                  </div>
                </div>

                <AnimatePresence>
                  {hoveredRank === item.rank && (
                    <motion.div initial={{ opacity: 0, x: 4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 4 }}
                      className="shrink-0 flex items-center gap-1">
                      <button className="p-1 border border-white/10 bg-white/3 hover:border-primary/30 hover:bg-primary/5 transition-all"
                        style={{ clipPath: clip(3) }}>
                        <ShoppingCart className="h-3 w-3 text-white/30 hover:text-primary" />
                      </button>
                      <button className="p-1 border border-white/10 bg-white/3 hover:border-white/20 transition-all"
                        style={{ clipPath: clip(3) }}>
                        <Eye className="h-3 w-3 text-white/30" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="px-4 py-2 border-t border-white/5 bg-black/20 flex items-center justify-between">
        <span className="text-[6px] font-mono text-white/15">Gerçek zamanlı satış verilerine dayanmaktadır</span>
        <Link href="/products">
          <button className="text-[7px] font-mono text-primary/40 hover:text-primary transition-colors">Tüm ürünleri gör →</button>
        </Link>
      </div>
    </div>
  );
}
