import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, X, ShoppingCart, Heart, Star, Zap, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface CyberQuickViewProps {
  productId?: number;
  productName?: string;
  price?: number;
  oldPrice?: number;
  rating?: number;
  reviews?: number;
  emoji?: string;
  color?: string;
  features?: string[];
  inStock?: boolean;
}

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberQuickView({
  productId = 1,
  productName = "RTX 4090 ASUS ROG STRIX OC 24GB",
  price = 59999,
  oldPrice = 69999,
  rating = 4.9,
  reviews = 2847,
  emoji = "🎮",
  color = "#00ff41",
  features = ["24GB GDDR6X", "Ada Lovelace", "PCIe 5.0", "DLSS 3.5", "2.52 GHz Boost"],
  inStock = true,
}: CyberQuickViewProps) {
  const [open, setOpen] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const discount = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 border border-white/8 bg-white/2 hover:border-primary/30 hover:bg-primary/6 text-[8px] font-mono text-white/30 hover:text-primary transition-all"
        style={{ clipPath: clip(5) }}>
        <Eye className="h-3 w-3" /> Hızlı Bakış
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[55]" />

            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="fixed inset-0 z-[56] flex items-center justify-center p-4 pointer-events-none">

              <div className="w-full max-w-lg pointer-events-auto border overflow-hidden shadow-2xl"
                style={{ clipPath: clip(16), borderColor: `${color}25`, background: `linear-gradient(135deg, ${color}05, transparent 60%), #080808` }}>
                <div className="h-0.5" style={{ background: `linear-gradient(90deg, ${color}60, transparent)` }} />

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/30">
                  <div className="flex items-center gap-1.5">
                    <Eye className="h-3 w-3" style={{ color }} />
                    <span className="text-[9px] font-black uppercase text-white/40 tracking-widest"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Hızlı Bakış</span>
                  </div>
                  <button onClick={() => setOpen(false)} className="text-white/15 hover:text-white/60 transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex gap-5">
                    {/* Product image */}
                    <div className="w-28 h-28 flex items-center justify-center border text-5xl shrink-0"
                      style={{ clipPath: clip(10), borderColor: `${color}20`, background: `${color}06` }}>
                      {emoji}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="text-base font-black text-white/80 leading-tight mb-1"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{productName}</div>

                      <div className="flex items-center gap-1.5 mb-2">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className="h-2.5 w-2.5"
                            style={{ color: "#fbbf24", fill: s <= Math.round(rating) ? "#fbbf24" : "transparent" }} />
                        ))}
                        <span className="text-[7px] font-mono text-white/20">({reviews.toLocaleString("tr-TR")})</span>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {features.map(f => (
                          <span key={f} className="text-[7px] font-mono border border-white/8 bg-white/2 px-1.5 py-px"
                            style={{ clipPath: clip(3) }}>{f}</span>
                        ))}
                      </div>

                      <div className="flex items-baseline gap-2 mb-3">
                        <div className="text-2xl font-black" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                          {price.toLocaleString("tr-TR")}₺
                        </div>
                        {oldPrice && (
                          <>
                            <span className="text-sm font-mono text-white/20 line-through">{oldPrice.toLocaleString("tr-TR")}₺</span>
                            <span className="text-[8px] font-black border px-1.5 py-0.5"
                              style={{ color, borderColor: `${color}40`, background: `${color}10` }}>-%{discount}</span>
                          </>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <motion.button
                          onClick={handleAddToCart}
                          disabled={!inStock}
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                          className="flex items-center gap-2 flex-1 justify-center py-2 text-[9px] font-black uppercase text-black disabled:opacity-40"
                          style={{ clipPath: clip(6), background: color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                          <ShoppingCart className="h-3.5 w-3.5" />
                          {addedToCart ? "Eklendi ✓" : inStock ? "Sepete Ekle" : "Stok Yok"}
                        </motion.button>
                        <button onClick={() => setWishlisted(w => !w)}
                          className="p-2 border transition-all"
                          style={{ clipPath: clip(5), borderColor: wishlisted ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.08)", background: wishlisted ? "rgba(239,68,68,0.08)" : "transparent" }}>
                          <Heart className="h-4 w-4" style={{ color: wishlisted ? "#ef4444" : "rgba(255,255,255,0.2)", fill: wishlisted ? "#ef4444" : "transparent" }} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-4 py-2 border-t border-white/5 bg-black/20 flex items-center justify-between">
                  <span className="text-[7px] font-mono text-white/15">Ürün detayları için tıklayın</span>
                  <Link href={`/products/${productId}`} onClick={() => setOpen(false)}>
                    <button className="flex items-center gap-1 text-[8px] font-mono transition-colors hover:text-primary" style={{ color }}>
                      Ürün Sayfası <ArrowRight className="h-3 w-3" />
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
