import { useEffect, useState } from "react";
import { ShoppingCart, Heart, GitCompare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Product } from "@workspace/api-client-react";

interface StickyATCBarProps {
  product: Product;
  anchorRef: React.RefObject<HTMLElement | null>;
  onAddToCart: () => void;
  isPending: boolean;
  onWishlist: () => void;
  inWishlist: boolean;
  onCompare: () => void;
  inCompare: boolean;
}

const FALLBACK_IMAGE = "/images/placeholder.png";

export function StickyATCBar({
  product, anchorRef, onAddToCart, isPending,
  onWishlist, inWishlist, onCompare, inCompare,
}: StickyATCBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [anchorRef]);

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -64, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-50 border-b border-primary/25"
          style={{ background: "rgba(8,8,8,0.97)", backdropFilter: "blur(12px)", boxShadow: "0 4px 32px rgba(0,0,0,0.8)" }}
        >
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <div className="container mx-auto px-4 py-2.5 flex items-center gap-4">
            {/* Product info */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-9 h-9 bg-black/60 border border-white/8 flex items-center justify-center shrink-0">
                <img
                  src={product.imageUrl || FALLBACK_IMAGE}
                  alt={product.name}
                  className="max-w-full max-h-full object-contain p-0.5"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src.endsWith(FALLBACK_IMAGE)) return;
                    img.src = FALLBACK_IMAGE;
                  }}
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white/70 truncate"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-sm" style={{ color: "#00ff41" }}>
                    {product.price.toLocaleString("tr-TR")} ₺
                  </span>
                  {discount > 0 && (
                    <span className="text-[9px] font-black text-white bg-secondary px-1.5 py-px">%{discount}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={onWishlist}
                className="w-8 h-8 flex items-center justify-center border transition-all"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                  background: inWishlist ? "rgba(255,34,0,0.12)" : "rgba(255,255,255,0.04)",
                  borderColor: inWishlist ? "rgba(255,34,0,0.5)" : "rgba(255,255,255,0.12)",
                }}>
                <Heart className={`h-3.5 w-3.5 ${inWishlist ? "fill-secondary text-secondary" : "text-white/40"}`} />
              </button>
              <button onClick={onCompare}
                className="w-8 h-8 flex items-center justify-center border transition-all"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                  background: inCompare ? "rgba(0,170,255,0.12)" : "rgba(255,255,255,0.04)",
                  borderColor: inCompare ? "rgba(0,170,255,0.5)" : "rgba(255,255,255,0.12)",
                }}>
                <GitCompare className={`h-3.5 w-3.5 ${inCompare ? "text-blue-400" : "text-white/40"}`} />
              </button>
              <button
                onClick={onAddToCart}
                disabled={isPending || product.stock === 0}
                className="flex items-center gap-2 px-5 py-2 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-colors"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                  boxShadow: "0 0 16px rgba(0,255,65,0.25)",
                }}>
                <ShoppingCart className="h-3.5 w-3.5" />
                {isPending ? "Ekleniyor..." : "Sepete Ekle"}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
