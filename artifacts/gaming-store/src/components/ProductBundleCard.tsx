import { useState } from "react";
import { motion } from "framer-motion";
import { Package, Zap, ShoppingCart, ChevronDown, ChevronUp, Star, Percent } from "lucide-react";

interface BundleItem {
  name: string;
  brand: string;
  price: number;
  emoji: string;
}

interface ProductBundleCardProps {
  title?: string;
  description?: string;
  items?: BundleItem[];
  discount?: number;
  color?: string;
  badge?: string;
}

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const DEFAULT_ITEMS: BundleItem[] = [
  { name: "RTX 4080 SUPER 16GB", brand: "ASUS ROG", price: 28999, emoji: "🎮" },
  { name: "Core i9-14900K", brand: "Intel", price: 14599, emoji: "💻" },
  { name: "DDR5 64GB 6400MHz", brand: "G.Skill", price: 7899, emoji: "🔧" },
  { name: "Samsung 990 Pro 2TB", brand: "Samsung", price: 4299, emoji: "💾" },
];

export function ProductBundleCard({
  title = "Ultimate Gaming Bundle",
  description = "Sıfırdan kurulum için her şey dahil",
  items = DEFAULT_ITEMS,
  discount = 12,
  color = "#00ff41",
  badge = "BEST VALUE",
}: ProductBundleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);

  const originalTotal = items.reduce((s, i) => s + i.price, 0);
  const discountedTotal = Math.round(originalTotal * (1 - discount / 100));
  const savings = originalTotal - discountedTotal;

  const handleAdd = () => {
    setAdding(true);
    setTimeout(() => setAdding(false), 1500);
  };

  return (
    <div className="border overflow-hidden relative group"
      style={{ clipPath: clip(14), borderColor: `${color}25`, background: `${color}04` }}>

      {/* Glow top */}
      <div className="absolute top-0 inset-x-0 h-px" style={{ background: `linear-gradient(90deg,transparent,${color}60,transparent)` }} />

      {/* Badge */}
      {badge && (
        <div className="absolute top-3 right-3 text-[7px] font-black px-2 py-0.5 border uppercase tracking-widest"
          style={{ color, borderColor: `${color}40`, background: `${color}15` }}>
          {badge}
        </div>
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="p-2 border shrink-0" style={{ clipPath: clip(5), borderColor: `${color}30`, background: `${color}10` }}>
            <Package className="h-4 w-4" style={{ color }} />
          </div>
          <div>
            <div className="font-black text-base text-white/80" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{title}</div>
            <div className="text-[8px] font-mono text-white/30">{description}</div>
          </div>
        </div>

        {/* Items preview */}
        <div className="flex gap-1.5 flex-wrap mb-3">
          {items.slice(0, expanded ? items.length : 3).map((item, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-1.5 border border-white/8 bg-white/3 px-2 py-1.5"
              style={{ clipPath: clip(4) }}>
              <span className="text-sm">{item.emoji}</span>
              <div>
                <div className="text-[8px] font-bold text-white/60 line-clamp-1 max-w-[120px]"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</div>
                <div className="text-[7px] font-mono text-white/25">{item.price.toLocaleString("tr-TR")} ₺</div>
              </div>
            </motion.div>
          ))}
          {!expanded && items.length > 3 && (
            <button onClick={() => setExpanded(true)}
              className="flex items-center gap-1 border border-white/8 px-2 py-1.5 text-[7px] font-mono text-white/30 hover:text-white/50 transition-colors"
              style={{ clipPath: clip(4) }}>
              +{items.length - 3} daha <ChevronDown className="h-2.5 w-2.5" />
            </button>
          )}
          {expanded && (
            <button onClick={() => setExpanded(false)}
              className="flex items-center gap-1 text-[7px] font-mono text-white/20 hover:text-white/40 transition-colors px-2">
              Gizle <ChevronUp className="h-2.5 w-2.5" />
            </button>
          )}
        </div>

        {/* Pricing */}
        <div className="border-t border-white/6 pt-3 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-[8px] font-mono text-white/20 line-through">{originalTotal.toLocaleString("tr-TR")} ₺</span>
              <span className="text-[7px] font-black flex items-center gap-0.5 px-1 py-0.5 border"
                style={{ color, borderColor: `${color}30`, background: `${color}10` }}>
                <Percent className="h-2 w-2" />-%{discount}
              </span>
            </div>
            <div className="text-2xl font-black" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
              {discountedTotal.toLocaleString("tr-TR")} ₺
            </div>
            <div className="text-[7px] font-mono text-primary/60">
              {savings.toLocaleString("tr-TR")} ₺ tasarruf ediyorsun!
            </div>
          </div>

          <motion.button onClick={handleAdd}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 px-4 py-2.5 text-[9px] font-black uppercase tracking-wide text-black transition-all"
            style={{
              clipPath: clip(6),
              background: adding ? "#00d4ff" : color,
              boxShadow: `0 0 20px ${color}25`,
              fontFamily: "'Barlow Condensed',sans-serif",
            }}>
            {adding ? (
              <><Star className="h-3 w-3" /> Eklendi!</>
            ) : (
              <><ShoppingCart className="h-3 w-3" /> Sepete Ekle</>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
