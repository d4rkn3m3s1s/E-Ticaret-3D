import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { ShoppingCart, Star, Heart, Eye, Zap, GitCompare, Truck } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useWishlist } from "@/hooks/useWishlist";
import { useCompare } from "@/hooks/useCompare";
import { QuickViewModal } from "@/components/QuickViewModal";

const FALLBACK_IMAGE = "/images/placeholder.png";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const { toggle: wishToggle, has: wishHas } = useWishlist();
  const { toggle: compareToggle, has: compareHas, isFull } = useCompare();
  const [quickView, setQuickView] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${product.name} eklendi.` });
        },
        onError: () => {
          toast({ title: "Hata", description: "Tekrar dene.", variant: "destructive" });
        },
      }
    );
  };

  const handleWishlist = (e: React.MouseEvent) => { e.preventDefault(); wishToggle(product.id); };
  const handleQuickView = (e: React.MouseEvent) => { e.preventDefault(); setQuickView(true); };
  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!compareHas(product.id) && isFull) {
      toast({ title: "Karşılaştırma Dolu", description: "Maksimum 3 ürün karşılaştırabilirsiniz.", variant: "destructive" });
      return;
    }
    compareToggle(product.id);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  const isWishlisted = wishHas(product.id);
  const isCompared = compareHas(product.id);
  const isLowStock = product.stock > 0 && product.stock <= 5;

  // Deterministic "viewer" count seeded by product id
  const viewerCount = useMemo(() => (product.id * 13 + 7) % 44 + 6, [product.id]);
  // Free shipping for products > 5000₺
  const freeShipping = product.price >= 5000;
  // Stock bar (cap at 20 for visual)
  const stockBarPct = Math.min(100, (product.stock / 20) * 100);

  return (
    <>
      <Link href={`/products/${product.id}`}>
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="h-full"
        >
          <div
            className="group h-full flex flex-col bg-[#0d0d0d] border border-white/8 hover:border-primary/60 transition-all duration-200 relative overflow-hidden"
            style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}
          >
            {/* Corner accents */}
            <div className="absolute top-0 right-0 w-[10px] h-[10px] border-t-[2px] border-r-[2px] border-primary/50 z-20 pointer-events-none group-hover:border-primary transition-colors" />
            <div className="absolute bottom-0 left-0 w-[10px] h-[10px] border-b-[2px] border-l-[2px] border-primary/20 z-20 pointer-events-none group-hover:border-primary/50 transition-colors" />

            {/* Hover glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-primary/4 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-0" />

            {/* Image area */}
            <div className="relative overflow-hidden bg-black/60" style={{ aspectRatio: "1/1" }}>
              {/* Scan lines */}
              <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.05)_3px,rgba(0,0,0,0.05)_4px)] z-10 pointer-events-none" />

              {/* Viewer count — top left live badge */}
              <div className="absolute top-2 left-2 z-30 flex items-center gap-1 px-1.5 py-0.5 bg-black/80 border border-white/10"
                style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[8px] font-mono text-white/40">{viewerCount} inceliyor</span>
              </div>

              {/* Action buttons — appear on hover */}
              <div className="absolute top-2 right-2 z-30 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-200">
                <button onClick={handleWishlist}
                  className="w-7 h-7 flex items-center justify-center border transition-all"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                    background: isWishlisted ? "rgba(255,34,0,0.15)" : "rgba(0,0,0,0.7)",
                    borderColor: isWishlisted ? "rgba(255,34,0,0.6)" : "rgba(255,255,255,0.15)",
                  }}>
                  <Heart className={`w-3 h-3 transition-colors ${isWishlisted ? "fill-secondary text-secondary" : "text-white/50"}`} />
                </button>
                <button onClick={handleQuickView}
                  className="w-7 h-7 flex items-center justify-center border border-white/15 bg-black/70 transition-all hover:border-primary/50"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                  <Eye className="w-3 h-3 text-white/50 hover:text-primary" />
                </button>
                <button onClick={handleCompare}
                  className="w-7 h-7 flex items-center justify-center border transition-all"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                    background: isCompared ? "rgba(0,170,255,0.15)" : "rgba(0,0,0,0.7)",
                    borderColor: isCompared ? "rgba(0,170,255,0.6)" : "rgba(255,255,255,0.15)",
                  }}>
                  <GitCompare className={`w-3 h-3 ${isCompared ? "text-blue-400" : "text-white/50"}`} />
                </button>
              </div>

              {/* Badges */}
              {product.newArrival && (
                <div className="absolute top-0 left-0 z-20">
                  <div className="bg-secondary text-white text-[9px] font-black tracking-widest px-2 py-1 uppercase"
                    style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 6px) 100%, 0 100%)" }}>YENİ</div>
                </div>
              )}
              {discount > 0 && (
                <div className="absolute bottom-2 left-2 z-20">
                  <div className="bg-secondary text-white font-black px-2 py-0.5 text-[9px] tracking-wider"
                    style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                    %{discount} İNDİRİM
                  </div>
                </div>
              )}
              {product.stock === 0 && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70">
                  <span className="text-white/50 font-mono font-bold text-xs tracking-widest border border-white/20 px-3 py-1">STOK YOK</span>
                </div>
              )}

              <motion.img
                src={product.imageUrl || FALLBACK_IMAGE}
                alt={product.name}
                className="w-full h-full object-contain p-4 z-10 relative"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src.endsWith(FALLBACK_IMAGE)) return;
                  img.src = FALLBACK_IMAGE;
                }}
                whileHover={{ scale: 1.08 }}
                transition={{ duration: 0.35 }}
              />
            </div>

            {/* Content */}
            <div className="flex flex-col flex-1 p-3 gap-2 z-10">
              <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
                {product.brand}
              </span>

              <h3 className="text-sm font-bold leading-tight line-clamp-2 text-foreground/80 group-hover:text-white transition-colors"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>
                {product.name}
              </h3>

              {/* Rating */}
              <div className="flex items-center gap-1 mt-auto">
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} className={`w-2.5 h-2.5 ${i < Math.round(product.rating) ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
                ))}
                <span className="text-[10px] text-muted-foreground ml-1">({product.reviewCount})</span>
              </div>

              {/* Stock progress bar */}
              {product.stock > 0 && product.stock <= 20 && (
                <div className="space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[8px] font-mono text-white/25">Stok Durumu</span>
                    {isLowStock && (
                      <span className="text-[8px] font-bold text-orange-400 flex items-center gap-0.5">
                        <Zap className="h-2 w-2" /> Son {product.stock}!
                      </span>
                    )}
                  </div>
                  <div className="h-[3px] w-full bg-white/6 overflow-hidden"
                    style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stockBarPct}%` }}
                      transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                      className="h-full"
                      style={{ background: stockBarPct > 50 ? "#00ff41" : stockBarPct > 20 ? "#f59e0b" : "#ef4444" }}
                    />
                  </div>
                </div>
              )}

              {/* Free shipping badge */}
              {freeShipping && (
                <div className="flex items-center gap-1 text-[9px] font-bold text-primary/60">
                  <Truck className="h-2.5 w-2.5" /> Ücretsiz Kargo
                </div>
              )}

              {/* Price + Cart */}
              <div className="flex items-end justify-between pt-2 border-t border-white/6 mt-1">
                <div className="flex flex-col">
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-[10px] text-muted-foreground line-through font-mono">
                      {product.originalPrice.toLocaleString("tr-TR")} ₺
                    </span>
                  )}
                  <span
                    className="font-black font-mono leading-none"
                    style={{ fontSize: "1.1rem", color: "#00ff41", textShadow: "0 0 8px rgba(0,255,65,0.45)" }}
                  >
                    {product.price.toLocaleString("tr-TR")} ₺
                  </span>
                  {product.price >= 1000 && (
                    <span className="text-[8px] font-mono text-white/30 mt-0.5">
                      12x{" "}
                      <span style={{ color: "rgba(0,255,65,0.55)" }}>
                        {Math.ceil(product.price / 12).toLocaleString("tr-TR")} ₺
                      </span>
                    </span>
                  )}
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={addToCartMutation.isPending || product.stock === 0}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(0,255,65,0.45)",
                    color: "#00ff41",
                    clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(0,255,65,0.14)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "0 0 12px rgba(0,255,65,0.25)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.boxShadow = "none";
                  }}
                >
                  <ShoppingCart className="w-3 h-3" />
                  Ekle
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </Link>

      <QuickViewModal product={quickView ? product : null} onClose={() => setQuickView(false)} />
    </>
  );
}
