import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Zap, Heart } from "lucide-react";

const clip = (s = 0) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  productName: string;
  price: number;
  originalPrice?: number;
  image?: string;
  inStock: boolean;
  onAddToCart: () => void;
  onWishlist: () => void;
  inWishlist?: boolean;
  anchorRef?: React.RefObject<HTMLElement | null>;
}

export function StickyProductBar({ productName, price, originalPrice, image, inStock, onAddToCart, onWishlist, inWishlist = false, anchorRef }: Props) {
  const [visible, setVisible] = useState(false);
  const FALLBACK = "/images/placeholder.png";

  useEffect(() => {
    const handleScroll = () => {
      if (anchorRef?.current) {
        const rect = anchorRef.current.getBoundingClientRect();
        setVisible(rect.bottom < 0);
      } else {
        setVisible(window.scrollY > 600);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [anchorRef]);

  const discount = originalPrice && originalPrice > price
    ? Math.round((1 - price / originalPrice) * 100)
    : 0;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-40 border-b border-white/8 bg-black/95 backdrop-blur-xl"
          style={{ boxShadow: "0 4px 30px rgba(0,0,0,0.8)" }}
        >
          <div className="container mx-auto px-4 py-2.5 flex items-center gap-4">
            {/* Image */}
            <div className="w-10 h-10 border border-white/8 bg-black/50 overflow-hidden shrink-0" style={{ clipPath: clip(4) }}>
              <img src={image || FALLBACK} onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }} alt={productName} className="w-full h-full object-cover" />
            </div>

            {/* Name */}
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm text-white/70 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{productName}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono font-black text-base text-primary">₺{price.toLocaleString()}</span>
                {discount > 0 && <span className="text-[8px] font-mono text-white/25 line-through">₺{originalPrice!.toLocaleString()}</span>}
                {discount > 0 && <span className="text-[7px] font-mono font-black px-1 py-0.5 bg-secondary/15 text-secondary" style={{ clipPath: clip(2) }}>-{discount}%</span>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={onWishlist}
                className="p-2 border transition-all"
                style={{
                  clipPath: clip(4),
                  borderColor: inWishlist ? "rgba(255,60,60,0.4)" : "rgba(255,255,255,0.1)",
                  background: inWishlist ? "rgba(255,60,60,0.1)" : "transparent",
                }}>
                <Heart className="h-3.5 w-3.5" fill={inWishlist ? "#ff3c3c" : "none"} stroke={inWishlist ? "#ff3c3c" : "rgba(255,255,255,0.4)"} />
              </button>
              <button onClick={onAddToCart} disabled={!inStock}
                className="flex items-center gap-2 px-4 py-2 font-mono font-black text-[10px] uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-all"
                style={{ clipPath: clip(6) }}>
                <ShoppingCart className="h-3.5 w-3.5" />
                {inStock ? "Sepete Ekle" : "Stok Yok"}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
