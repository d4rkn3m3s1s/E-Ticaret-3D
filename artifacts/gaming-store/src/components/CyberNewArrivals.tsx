import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Clock } from "lucide-react";
import { Link } from "wouter";

interface NewProduct {
  id: number;
  name: string;
  brand: string;
  price: number;
  emoji: string;
  color: string;
  daysAgo: number;
  isHot?: boolean;
}

const PRODUCTS: NewProduct[] = [
  { id: 1, name: "RTX 5090 Founders Edition 32GB", brand: "NVIDIA", price: 119999, emoji: "🚀", color: "#00ff41", daysAgo: 1, isHot: true },
  { id: 2, name: "Corsair K70 Pro TKL RGB", brand: "CORSAIR", price: 3299, emoji: "⌨️", color: "#00d4ff", daysAgo: 2 },
  { id: 3, name: "SteelSeries Arctis Nova Pro Wireless", brand: "STEELSERIES", price: 8499, emoji: "🎧", color: "#a78bfa", daysAgo: 3 },
  { id: 4, name: "ASUS ROG SWIFT PG27AQDM OLED", brand: "ASUS", price: 34999, emoji: "🖥️", color: "#f59e0b", daysAgo: 4 },
  { id: 5, name: "WD Black SN850X 4TB Gen5", brand: "WESTERN DIGITAL", price: 6999, emoji: "💾", color: "#ff6b00", daysAgo: 5 },
  { id: 6, name: "be quiet! Dark Power 13 1000W", brand: "BE QUIET!", price: 7299, emoji: "⚡", color: "#ef4444", daysAgo: 6 },
];

const clip = (s = 7) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberNewArrivals() {
  return (
    <section className="py-10 border-t border-white/5 bg-[#050505]">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1">// YENİ GELENLER</div>
            <h2 className="text-3xl font-black uppercase" style={{ fontFamily: "'Barlow Condensed',sans-serif", color: "rgba(255,255,255,0.85)" }}>
              Taze Gelenler
            </h2>
          </div>
          <Link href="/products?sort=newest">
            <motion.button whileHover={{ x: 3 }} className="flex items-center gap-1.5 text-[9px] font-mono text-white/25 hover:text-primary transition-colors">
              Tümünü Gör <ArrowRight className="h-3 w-3" />
            </motion.button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PRODUCTS.map((p, i) => (
            <Link key={p.id} href={`/products/${p.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-3 border border-white/6 bg-[#070707] hover:border-white/12 p-3.5 cursor-pointer group transition-all"
                style={{ clipPath: clip(10) }}>

                {/* Emoji */}
                <div className="w-12 h-12 flex items-center justify-center border text-2xl shrink-0 group-hover:scale-110 transition-transform"
                  style={{ clipPath: clip(6), borderColor: `${p.color}20`, background: `${p.color}08` }}>
                  {p.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[6px] font-mono text-white/20 uppercase">{p.brand}</span>
                    {p.isHot && (
                      <span className="text-[5px] font-black border px-1 py-px"
                        style={{ color: p.color, borderColor: `${p.color}40`, background: `${p.color}10` }}>
                        🔥 HOT
                      </span>
                    )}
                  </div>
                  <div className="text-[9px] font-bold text-white/70 group-hover:text-white/90 transition-colors leading-tight truncate"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {p.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-black font-mono" style={{ color: p.color }}>{p.price.toLocaleString("tr-TR")}₺</span>
                    <div className="flex items-center gap-0.5 text-white/15">
                      <Clock className="h-2 w-2" />
                      <span className="text-[5px] font-mono">{p.daysAgo} gün önce eklendi</span>
                    </div>
                  </div>
                </div>

                {/* Arrow */}
                <motion.div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  animate={{ x: [0, 3, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                  <ArrowRight className="h-3.5 w-3.5" style={{ color: p.color }} />
                </motion.div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
