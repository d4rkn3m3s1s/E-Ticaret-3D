import { motion } from "framer-motion";
import { Link } from "wouter";
import { ShoppingCart, Heart, Star, Zap } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/hooks/useWishlist";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number | null;
  imageUrl?: string | null;
  brand?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  stock: number;
  categorySlug?: string | null;
}

interface Props {
  product: Product;
  index?: number;
}

export function ProductListRow({ product, index = 0 }: Props) {
  const addToCartMutation = useAddToCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { toggle, has } = useWishlist();
  const sessionId = getSessionId();
  const isWished = has(product.id);
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  function handleCart(e: React.MouseEvent) {
    e.preventDefault();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: product.name });
        },
      }
    );
  }

  return (
    <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }}>
      <Link href={`${BASE}/products/${product.id}`}>
        <div className="group flex items-center gap-3 px-3 py-2.5 border border-white/5 bg-[#0a0a0a] hover:border-primary/20 hover:bg-[#0d0d0d] transition-all cursor-pointer"
          style={{ clipPath: clip(8) }}>
          {/* Image */}
          <div className="w-14 h-14 shrink-0 bg-black/50 border border-white/5 overflow-hidden" style={{ clipPath: clip(5) }}>
            <img src={product.imageUrl || FALLBACK}
              onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          </div>
          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest">{product.brand}</div>
            <div className="text-sm font-bold text-white/70 group-hover:text-white transition-colors line-clamp-1"
              style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</div>
            <div className="flex items-center gap-2 mt-0.5">
              {product.rating && (
                <div className="flex items-center gap-0.5">
                  <Star className="h-2.5 w-2.5 fill-yellow-400 text-yellow-400" />
                  <span className="text-[7px] font-mono text-white/20">{product.rating.toFixed(1)}</span>
                </div>
              )}
              <div className={`text-[7px] font-mono ${product.stock > 0 ? "text-primary/40" : "text-red-400/50"}`}>
                {product.stock > 0 ? "Stokta Var" : "Tükendi"}
              </div>
            </div>
          </div>
          {/* Price + actions */}
          <div className="shrink-0 flex items-center gap-2">
            <div className="text-right">
              <div className="font-mono font-black text-base text-primary">{product.price.toLocaleString()}₺</div>
              {discount > 0 && (
                <div className="flex items-center gap-1 justify-end">
                  <span className="text-[7px] font-mono text-white/15 line-through">{product.originalPrice!.toLocaleString()}₺</span>
                  <span className="text-[7px] font-mono font-black text-secondary">-{discount}%</span>
                </div>
              )}
            </div>
            <div className="flex gap-1.5">
              <button onClick={e => { e.preventDefault(); toggle(product.id); }}
                className="p-1.5 border transition-all"
                style={{ clipPath: clip(4), borderColor: isWished ? "rgba(236,72,153,0.5)" : "rgba(255,255,255,0.08)" }}>
                <Heart className="h-3 w-3" style={{ color: isWished ? "rgb(236,72,153)" : "rgba(255,255,255,0.25)" }} fill={isWished ? "rgb(236,72,153)" : "none"} />
              </button>
              <button onClick={handleCart} disabled={product.stock === 0}
                className="p-1.5 border border-primary/20 bg-primary/10 hover:bg-primary/20 transition-all disabled:opacity-30"
                style={{ clipPath: clip(4) }}>
                <ShoppingCart className="h-3 w-3 text-primary/70" />
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
