import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingCart, Heart, Star, Zap, Shield, Truck, ChevronRight } from "lucide-react";

interface ProductQuickViewProps {
  product?: {
    id: number;
    name: string;
    brand: string;
    price: number;
    originalPrice?: number;
    imageUrl?: string;
    rating?: number;
    reviewCount?: number;
    inStock?: boolean;
    specs?: Record<string, string>;
  };
  open: boolean;
  onClose: () => void;
  onAddToCart?: () => void;
}

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const DEMO_PRODUCT = {
  id: 1,
  name: "RTX 4090 Founders Edition 24GB",
  brand: "NVIDIA",
  price: 49999,
  originalPrice: 57999,
  imageUrl: "",
  rating: 4.9,
  reviewCount: 342,
  inStock: true,
  specs: {
    "VRAM": "24GB GDDR6X",
    "Boost Clock": "2.52 GHz",
    "Bellek Band.": "1008 GB/s",
    "TDP": "450W",
    "Bağlantı": "PCIe 4.0 x16",
  },
};

export function ProductQuickView({ product = DEMO_PRODUCT, open, onClose, onAddToCart }: ProductQuickViewProps) {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            onClick={onClose} />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-2xl mx-auto z-50 border border-white/10 bg-[#070707] shadow-2xl"
            style={{ clipPath: clip(14) }}>

            {/* Top accent */}
            <div className="h-0.5 w-full" style={{ background: "linear-gradient(90deg,#00ff41,#00d4ff,#a78bfa)" }} />

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">/// Hızlı Bakış</div>
              <button onClick={onClose} className="p-1 text-white/20 hover:text-white/60 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-5 gap-5">
              {/* Image */}
              <div className="col-span-2 flex items-center justify-center bg-black/40 border border-white/6 min-h-[160px]"
                style={{ clipPath: clip(8) }}>
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="max-h-40 max-w-full object-contain p-3" />
                ) : (
                  <div className="text-4xl opacity-30">🖥️</div>
                )}
              </div>

              {/* Info */}
              <div className="col-span-3 space-y-3">
                <div>
                  <div className="text-[8px] font-mono text-white/30 uppercase">{product.brand}</div>
                  <h3 className="text-base font-black text-white/85 leading-tight" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {product.name}
                  </h3>
                </div>

                {/* Rating */}
                {product.rating && (
                  <div className="flex items-center gap-1.5">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3 w-3"
                          style={{ fill: i < Math.round(product.rating!) ? "#f59e0b" : "transparent", color: "#f59e0b" }} />
                      ))}
                    </div>
                    <span className="text-[8px] font-mono text-white/30">{product.rating} ({product.reviewCount} yorum)</span>
                  </div>
                )}

                {/* Price */}
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {product.price.toLocaleString("tr-TR")} ₺
                  </span>
                  {discount > 0 && (
                    <>
                      <span className="text-sm font-mono text-white/25 line-through">{product.originalPrice!.toLocaleString("tr-TR")} ₺</span>
                      <span className="text-[9px] font-black bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5">-%{discount}</span>
                    </>
                  )}
                </div>

                {/* Specs */}
                {product.specs && (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                    {Object.entries(product.specs).map(([k, v]) => (
                      <div key={k} className="flex items-center gap-1">
                        <span className="text-[7px] font-mono text-white/20 w-16 shrink-0">{k}</span>
                        <span className="text-[7px] font-black font-mono text-white/50">{v}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={onAddToCart}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[9px] font-black uppercase tracking-wide text-black bg-primary hover:bg-primary/90 transition-all"
                    style={{ clipPath: clip(6), fontFamily: "'Barlow Condensed',sans-serif" }}>
                    <ShoppingCart className="h-3.5 w-3.5" /> Sepete Ekle
                  </motion.button>
                  <button className="px-3 py-2.5 border border-white/10 hover:border-white/20 transition-all text-white/30 hover:text-white/60"
                    style={{ clipPath: clip(6) }}>
                    <Heart className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Trust */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { icon: Truck, label: "Ücretsiz Kargo" },
                    { icon: Shield, label: "2 Yıl Garanti" },
                    { icon: Zap, label: "Hızlı Teslimat" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-1 text-[7px] font-mono text-white/25">
                      <Icon className="h-2.5 w-2.5 text-primary/40" /> {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-white/5 px-5 py-2.5 flex items-center justify-between">
              <div className="text-[7px] font-mono text-white/20">
                {product.inStock ? (
                  <span className="text-primary">● Stokta Mevcut</span>
                ) : (
                  <span className="text-red-400">● Stok Tükendi</span>
                )}
              </div>
              <a href={`/products/${product.id}`} className="flex items-center gap-1 text-[8px] font-mono text-white/30 hover:text-white/60 transition-colors">
                Detaylı Sayfaya Git <ChevronRight className="h-3 w-3" />
              </a>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
