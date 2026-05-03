import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingCart, Star, Zap, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { Product, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/hooks/useWishlist";
import { Heart } from "lucide-react";

const FALLBACK_IMAGE = "/images/placeholder.png";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const { toggle, has } = useWishlist();

  const handleAddToCart = () => {
    if (!product) return;
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${product.name} eklendi.` });
          onClose();
        },
      }
    );
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-2xl bg-[#0d0d0d] border border-white/12 overflow-hidden"
            style={{
              clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))",
            }}
          >
            {/* Corner accents */}
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary/60 z-20 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary/30 z-20 pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/6 bg-primary/4">
              <span className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">/// HIZLI GÖRÜNÜM</span>
              <button onClick={onClose} className="text-white/30 hover:text-white transition-colors p-1">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-0">
              {/* Image */}
              <div className="relative bg-black/60 flex items-center justify-center p-8" style={{ aspectRatio: "1/1" }}>
                <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.05)_3px,rgba(0,0,0,0.05)_4px)]" />
                {product.originalPrice && product.originalPrice > product.price && (
                  <div className="absolute top-3 left-0 z-10">
                    <div className="bg-secondary text-white text-[10px] font-black px-3 py-1"
                      style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%)" }}>
                      %{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)} İNDİRİM
                    </div>
                  </div>
                )}
                <motion.img
                  src={product.imageUrl || FALLBACK_IMAGE}
                  alt={product.name}
                  className="max-h-[200px] object-contain drop-shadow-2xl relative z-10"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src.endsWith(FALLBACK_IMAGE)) return;
                    img.src = FALLBACK_IMAGE;
                  }}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                />
              </div>

              {/* Info */}
              <div className="p-5 flex flex-col gap-3">
                <div>
                  <span className="text-[9px] font-mono font-black text-primary/60 uppercase tracking-widest">{product.brand}</span>
                  <h2 className="font-black text-base text-white leading-tight mt-1" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                    {product.name}
                  </h2>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-1.5">
                  <div className="flex gap-0.5">
                    {Array(5).fill(0).map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < Math.round(product.rating) ? "fill-primary text-primary" : "fill-white/10 text-white/10"}`} />
                    ))}
                  </div>
                  <span className="text-xs text-white/40">{product.rating.toFixed(1)} ({product.reviewCount} yorum)</span>
                </div>

                {/* Specs preview */}
                {product.specs && typeof product.specs === 'object' && (
                  <div className="space-y-1 border border-white/6 p-3 bg-black/30">
                    {Object.entries(product.specs as Record<string, string>).slice(0, 4).map(([k, v]) => (
                      <div key={k} className="flex gap-2 text-[10px]">
                        <span className="text-white/30 shrink-0 w-20 truncate">{k}</span>
                        <span className="text-white/70">{v}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Price */}
                <div className="mt-auto">
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="text-xs text-white/30 line-through font-mono">{product.originalPrice.toLocaleString("tr-TR")} ₺</div>
                  )}
                  <div className="font-black font-mono text-2xl" style={{ color: "#00ff41", textShadow: "0 0 12px rgba(0,255,65,0.5)" }}>
                    {product.price.toLocaleString("tr-TR")} ₺
                  </div>
                  {product.stock > 0 && product.stock <= 5 && (
                    <div className="text-[10px] text-orange-400 font-bold mt-0.5 flex items-center gap-1">
                      <Zap className="h-2.5 w-2.5" /> Son {product.stock} adet!
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={handleAddToCart}
                    disabled={addToCartMutation.isPending || product.stock === 0}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-colors"
                    style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Sepete Ekle
                  </button>

                  <button
                    onClick={() => toggle(product.id)}
                    className="px-3 py-2 border transition-all"
                    style={{
                      clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                      borderColor: has(product.id) ? "rgba(255,34,0,0.6)" : "rgba(255,255,255,0.15)",
                    }}
                  >
                    <Heart className={`h-4 w-4 ${has(product.id) ? "fill-secondary text-secondary" : "text-white/40"}`} />
                  </button>
                </div>

                <Link href={`/products/${product.id}`} onClick={onClose}>
                  <div className="flex items-center gap-1 text-[10px] text-white/30 hover:text-primary transition-colors cursor-pointer">
                    <ExternalLink className="h-3 w-3" />
                    Ürün detayına git
                  </div>
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
