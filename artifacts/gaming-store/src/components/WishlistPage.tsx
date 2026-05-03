import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useWishlist } from "@/hooks/useWishlist";
import { useGetFeaturedProducts, useGetPopularProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function WishlistPage() {
  const { ids, toggle } = useWishlist();
  const { data: featured } = useGetFeaturedProducts();
  const { data: popular } = useGetPopularProducts();
  const addToCartMutation = useAddToCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const sessionId = getSessionId();

  const allProducts = [...(featured ?? []), ...(popular ?? [])];
  const seen = new Set<number>();
  const unique = allProducts.filter(p => { if (seen.has(p.id)) return false; seen.add(p.id); return true; });
  const wishlistProducts = unique.filter((p: { id: number }) => ids.includes(p.id));

  function handleAddToCart(productId: number, name: string) {
    addToCartMutation.mutate(
      { data: { sessionId, productId, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${name} sepete eklendi.` });
        },
      }
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/products">
          <button className="p-2 border border-white/8 hover:border-white/20 transition-colors" style={{ clipPath: clip(5) }}>
            <ArrowLeft className="h-4 w-4 text-white/40" />
          </button>
        </Link>
        <div className="p-2 border border-red-500/30 bg-red-500/8" style={{ clipPath: clip(6) }}>
          <Heart className="h-5 w-5 text-red-400 fill-red-400" />
        </div>
        <div>
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-[0.3em]">/// FAVORİLERİM</div>
          <h1 className="font-mono font-black text-3xl tracking-wider text-white">İSTEK LİSTEM</h1>
        </div>
        <div className="ml-auto text-[9px] font-mono text-white/20">{wishlistProducts.length} ürün</div>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <Heart className="h-12 w-12 text-white/8 mx-auto" />
          <div className="text-[11px] font-mono text-white/20">İstek listesi boş</div>
          <Link href="/products">
            <button className="px-6 py-2 font-mono font-black text-[10px] uppercase tracking-wider text-black bg-primary" style={{ clipPath: clip(6) }}>
              Ürünlere Göz At
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence>
            {wishlistProducts.map((product: any, i: number) => (
              <motion.div key={product.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.06 }}
                className="border border-white/6 hover:border-white/12 bg-[#080808] overflow-hidden group transition-all"
                style={{ clipPath: clip(12) }}>
                <Link href={`${BASE}/products/${product.slug ?? product.id}`}>
                  <div className="aspect-square bg-black/50 overflow-hidden cursor-pointer">
                    <img src={product.imageUrl || FALLBACK}
                      onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </Link>
                <div className="p-4 space-y-3">
                  <Link href={`${BASE}/products/${product.slug ?? product.id}`}>
                    <div className="font-bold text-sm text-white/60 hover:text-white/80 transition-colors leading-snug cursor-pointer line-clamp-2"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {product.name}
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-lg text-primary">₺{product.price.toLocaleString()}</span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-[9px] font-mono text-white/20 line-through">₺{product.originalPrice.toLocaleString()}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleAddToCart(product.id, product.name)}
                      disabled={product.stock === 0}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 font-mono font-black text-[9px] uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-all"
                      style={{ clipPath: clip(6) }}>
                      <ShoppingCart className="h-3 w-3" />
                      {product.stock === 0 ? "Tükendi" : "Sepete Ekle"}
                    </button>
                    <button onClick={() => toggle(product.id)}
                      className="w-9 flex items-center justify-center border border-white/8 hover:border-red-500/30 hover:bg-red-500/8 transition-all"
                      style={{ clipPath: clip(5) }}>
                      <Trash2 className="h-3.5 w-3.5 text-white/20 hover:text-red-400 transition-colors" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
