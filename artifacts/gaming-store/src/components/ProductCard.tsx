import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Star, Zap } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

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

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link href={`/products/${product.id}`}>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className="h-full"
      >
        <div className="group h-full flex flex-col bg-[#0d0d0d] border border-white/8 hover:border-primary/60 transition-all duration-200 relative overflow-hidden"
          style={{
            clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))"
          }}
        >
          {/* Top-right corner accent */}
          <div className="absolute top-0 right-0 w-[10px] h-[10px] border-t-[2px] border-r-[2px] border-primary/60 z-20 pointer-events-none group-hover:border-primary transition-colors" />
          {/* Bottom-left corner accent */}
          <div className="absolute bottom-0 left-0 w-[10px] h-[10px] border-b-[2px] border-l-[2px] border-primary/30 z-20 pointer-events-none group-hover:border-primary/60 transition-colors" />

          {/* Hover glow sweep */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-0" />

          {/* Image area */}
          <div className="relative overflow-hidden bg-black/60" style={{ aspectRatio: "1/1" }}>
            {/* Scan lines on image */}
            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.06)_3px,rgba(0,0,0,0.06)_4px)] z-10 pointer-events-none" />

            {/* Badges */}
            {product.newArrival && (
              <div className="absolute top-0 left-0 z-20">
                <div className="bg-secondary text-white text-[9px] font-black tracking-widest px-2 py-1 uppercase"
                  style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 6px) 100%, 0 100%)" }}>
                  YENİ
                </div>
              </div>
            )}
            {discount > 0 && (
              <div className="absolute top-0 right-0 z-20 flex flex-col items-end">
                <div className="bg-secondary text-white font-black px-2 py-1 text-xs"
                  style={{ clipPath: "polygon(6px 0, 100% 0, 100% 100%, 0 100%)" }}>
                  %{discount}
                </div>
              </div>
            )}
            {product.stock === 0 && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70">
                <span className="text-white/60 font-mono font-bold text-xs tracking-widest border border-white/20 px-3 py-1">
                  STOK YOK
                </span>
              </div>
            )}

            <motion.img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-contain p-4 z-10 relative"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.35 }}
            />
          </div>

          {/* Content */}
          <div className="flex flex-col flex-1 p-3 gap-2 z-10">
            {/* Brand */}
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
              {product.brand}
            </span>

            {/* Name */}
            <h3 className="text-sm font-bold leading-tight line-clamp-2 text-foreground/85 group-hover:text-white transition-colors"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: "0.9rem" }}>
              {product.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-1 mt-auto">
              {Array(5).fill(0).map((_, i) => (
                <Star
                  key={i}
                  className={`w-2.5 h-2.5 ${i < Math.round(product.rating) ? "fill-primary text-primary" : "fill-muted text-muted"}`}
                />
              ))}
              <span className="text-[10px] text-muted-foreground ml-1">({product.reviewCount})</span>
            </div>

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
                  style={{
                    fontSize: "1.1rem",
                    color: "#00ff41",
                    textShadow: "0 0 8px rgba(0,255,65,0.5)",
                  }}
                >
                  {product.price.toLocaleString("tr-TR")} ₺
                </span>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending || product.stock === 0}
                className="relative flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden transition-all"
                style={{
                  background: "transparent",
                  border: "1px solid rgba(0,255,65,0.5)",
                  color: "#00ff41",
                  clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(0,255,65,0.15)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 0 12px rgba(0,255,65,0.3)";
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
  );
}
