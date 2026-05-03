import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, ShoppingCart, Heart, Star } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrl?: string;
  rating?: number;
  reviewCount?: number;
  brand?: string;
  stock?: number;
}

interface Props {
  product: Product;
  children: React.ReactNode;
  onAddToCart?: () => void;
  onWishlist?: () => void;
}

export function HoverProductPreview({ product, children, onAddToCart, onWishlist }: Props) {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  function show() {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setVisible(true), 400);
  }

  function hide() {
    clearTimeout(timeoutRef.current);
    setVisible(false);
  }

  return (
    <div className="relative" onMouseEnter={show} onMouseLeave={hide}>
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute left-full top-0 ml-3 w-56 border border-white/10 bg-[#080808] z-50 pointer-events-none"
            style={{ clipPath: clip(12), boxShadow: "0 20px 60px rgba(0,0,0,0.9)" }}
          >
            <div className="aspect-video bg-black/60 overflow-hidden">
              <img src={product.imageUrl || FALLBACK}
                onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                alt={product.name}
                className="w-full h-full object-cover" />
            </div>
            <div className="p-3 space-y-2">
              {product.brand && (
                <div className="text-[7px] font-mono text-primary/50 uppercase tracking-widest">{product.brand}</div>
              )}
              <div className="font-bold text-sm text-white/70 leading-snug"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                {product.name}
              </div>
              {product.rating && (
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="h-2.5 w-2.5" fill={s <= Math.round(product.rating!) ? "#fbbf24" : "none"} stroke="#fbbf24" strokeWidth={1.5} />
                  ))}
                  <span className="text-[7px] font-mono text-white/20 ml-1">{product.rating.toFixed(1)}</span>
                </div>
              )}
              <div className="flex items-end gap-2">
                <span className="font-mono font-black text-lg text-primary">₺{product.price.toLocaleString()}</span>
                {discount > 0 && (
                  <>
                    <span className="text-[9px] font-mono text-white/20 line-through mb-0.5">₺{product.originalPrice!.toLocaleString()}</span>
                    <span className="text-[7px] font-mono font-black px-1 py-0.5 bg-secondary/15 text-secondary mb-0.5"
                      style={{ clipPath: clip(2) }}>-{discount}%</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${(product.stock ?? 0) > 0 ? "bg-primary" : "bg-red-500"}`} />
                <span className="text-[7px] font-mono text-white/20">
                  {(product.stock ?? 0) > 0 ? "Stokta Var" : "Stok Yok"}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
