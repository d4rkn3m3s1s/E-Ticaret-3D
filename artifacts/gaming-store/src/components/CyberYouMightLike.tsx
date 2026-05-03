import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ShoppingCart, Heart, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Link } from "wouter";

interface RecommendedProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  emoji: string;
  color: string;
  rating: number;
  reviews: number;
  reason: string;
  badge?: string;
}

const PRODUCTS: RecommendedProduct[] = [
  { id: "1", name: "RTX 4080 SUPER 16GB", category: "Ekran Kartı", price: 44999, oldPrice: 49999, emoji: "🔥", color: "#00ff41", rating: 4.8, reviews: 1243, reason: "Bütçenize en uygun seçenek" },
  { id: "2", name: "Corsair H170i Elite LCD", category: "Soğutma", price: 5499, emoji: "❄️", color: "#00d4ff", rating: 4.7, reviews: 867, reason: "RTX 4090 ile mükemmel uyum", badge: "Popüler" },
  { id: "3", name: "ASUS ROG Maximus Z790 Hero", category: "Anakart", price: 14999, oldPrice: 16999, emoji: "🛡️", color: "#a78bfa", rating: 4.9, reviews: 542, reason: "En çok tercih edilen anakart" },
  { id: "4", name: "Logitech G Pro X Superlight 2", category: "Mouse", price: 3799, emoji: "🖱️", color: "#f59e0b", rating: 4.9, reviews: 2847, reason: "E-spor oyuncularının tercihi", badge: "Editör Seçimi" },
  { id: "5", name: "G.Skill Trident Z5 RGB 32GB DDR5", category: "RAM", price: 4999, emoji: "⚡", color: "#ec4899", rating: 4.7, reviews: 723, reason: "Ryzen platformu için optimize" },
  { id: "6", name: "Samsung 990 Pro 2TB NVMe", category: "SSD", price: 4999, oldPrice: 5999, emoji: "💾", color: "#34d399", rating: 4.8, reviews: 1567, reason: "En hızlı tüketici SSD", badge: "En İyi" },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberYouMightLike() {
  const [page, setPage] = useState(0);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const perPage = 3;
  const maxPage = Math.ceil(PRODUCTS.length / perPage) - 1;
  const visibleProducts = PRODUCTS.slice(page * perPage, page * perPage + perPage);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-secondary" />
          <span className="text-sm font-black uppercase tracking-widest text-white/50"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Bunları da Beğenebilirsin</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
            className="p-1.5 border border-white/8 bg-white/2 hover:border-white/16 disabled:opacity-20 transition-all"
            style={{ clipPath: clip(4) }}>
            <ChevronLeft className="h-3 w-3 text-white/40" />
          </button>
          <button onClick={() => setPage(p => Math.min(maxPage, p + 1))} disabled={page === maxPage}
            className="p-1.5 border border-white/8 bg-white/2 hover:border-white/16 disabled:opacity-20 transition-all"
            style={{ clipPath: clip(4) }}>
            <ChevronRight className="h-3 w-3 text-white/40" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <AnimatePresence mode="wait">
          {visibleProducts.map((p, i) => {
            const discount = p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
            const isWishlisted = wishlist.has(p.id);
            return (
              <motion.div key={`${page}-${p.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: i * 0.07 }}
                className="border overflow-hidden group"
                style={{ clipPath: clip(10), borderColor: `${p.color}20`, background: `${p.color}04` }}>

                {/* Product image */}
                <div className="h-24 flex items-center justify-center border-b border-white/5 relative"
                  style={{ background: `${p.color}06` }}>
                  <div className="text-4xl">{p.emoji}</div>
                  {p.badge && (
                    <div className="absolute top-2 left-2 text-[5px] font-black border px-1.5 py-0.5"
                      style={{ clipPath: clip(3), color: p.color, borderColor: `${p.color}40`, background: `${p.color}12`, fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {p.badge}
                    </div>
                  )}
                  <button onClick={() => setWishlist(prev => { const next = new Set(prev); isWishlisted ? next.delete(p.id) : next.add(p.id); return next; })}
                    className="absolute top-2 right-2 p-1 border border-white/10 bg-black/40 transition-all hover:border-red-400/40"
                    style={{ clipPath: clip(3) }}>
                    <Heart className="h-3 w-3" style={{ color: isWishlisted ? "#ef4444" : "rgba(255,255,255,0.2)", fill: isWishlisted ? "#ef4444" : "transparent" }} />
                  </button>
                </div>

                <div className="p-3">
                  <div className="text-[8px] font-bold text-white/65 leading-tight mb-1"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</div>
                  <div className="text-[6px] font-mono text-white/20 mb-1.5 italic">"{p.reason}"</div>

                  <div className="flex items-center gap-1 mb-2">
                    <Star className="h-2.5 w-2.5 text-yellow-400" style={{ fill: "#fbbf24" }} />
                    <span className="text-[7px] font-mono text-white/30">{p.rating} ({p.reviews})</span>
                  </div>

                  <div className="flex items-center justify-between gap-1">
                    <div>
                      <div className="text-[10px] font-black" style={{ color: p.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                        {p.price.toLocaleString("tr-TR")}₺
                      </div>
                      {discount > 0 && (
                        <span className="text-[6px] font-mono text-white/20 line-through">{p.oldPrice!.toLocaleString("tr-TR")}₺</span>
                      )}
                    </div>
                    <button className="flex items-center gap-1 px-2.5 py-1.5 text-[7px] font-black uppercase text-black transition-all"
                      style={{ clipPath: clip(5), background: p.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                      <ShoppingCart className="h-2.5 w-2.5" />
                      Ekle
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Dots pagination */}
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {Array.from({ length: maxPage + 1 }, (_, i) => (
          <button key={i} onClick={() => setPage(i)}
            className="h-1 transition-all"
            style={{ width: page === i ? 16 : 6, clipPath: clip(2), background: page === i ? "#00ff41" : "rgba(255,255,255,0.15)" }} />
        ))}
      </div>
    </div>
  );
}
