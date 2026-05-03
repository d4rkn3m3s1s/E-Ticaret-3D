import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Eye, Star, ShoppingCart, TrendingUp } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/cart-session";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface ViewedProduct {
  id: number;
  name: string;
  brand: string;
  price: number;
  imageUrl: string | null;
  rating: number;
  viewCount: number;
}

export function MostViewedProducts() {
  const [products, setProducts] = useState<ViewedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();

  useEffect(() => {
    fetch(`${BASE}/api/admin/popular-products`, {
      headers: { "X-Admin-Token": "tekden2024admin" }
    })
      .then(r => r.json())
      .then(data => setProducts(Array.isArray(data) ? data.filter(p => p.viewCount > 0).slice(0, 8) : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading || products.length === 0) return null;

  const handleAddToCart = (product: ViewedProduct) => {
    const sessionId = getSessionId();
    addToCart.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: product.name });
        },
      }
    );
  };

  return (
    <section className="py-10 border-y border-white/5 bg-[#060606] relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(ellipse at 50% 100%, rgba(0,255,65,0.04) 0%, transparent 70%)" }} />

      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// TREND & POPÜLER</div>
            </div>
            <h2 className="font-mono font-black text-2xl tracking-wider text-white flex items-center gap-3">
              EN ÇOK İNCELENENLER
              <TrendingUp className="h-5 w-5 text-primary" />
            </h2>
          </div>
          <Link href="/products?sort=popular">
            <button className="text-[9px] font-mono font-black text-primary/50 hover:text-primary uppercase tracking-widest transition-colors flex items-center gap-1">
              Tümü → 
            </button>
          </Link>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <div className="group relative bg-[#0a0a0a] border border-white/6 hover:border-primary/30 transition-all cursor-pointer overflow-hidden"
                style={{ clipPath: clip(10) }}>
                {/* Rank badge */}
                <div className="absolute top-2 left-2 z-10 w-5 h-5 flex items-center justify-center text-[9px] font-black"
                  style={{ background: i === 0 ? "#f59e0b" : i === 1 ? "#9ca3af" : i === 2 ? "#cd7c2b" : "rgba(255,255,255,0.08)", clipPath: clip(4) }}>
                  {i + 1}
                </div>

                {/* View count */}
                <div className="absolute top-2 right-2 z-10 flex items-center gap-1 px-1.5 py-0.5 bg-black/60 border border-white/10"
                  style={{ clipPath: clip(3) }}>
                  <Eye className="h-2.5 w-2.5 text-primary/60" />
                  <span className="text-[8px] font-mono text-white/40">
                    {product.viewCount >= 1000 ? `${(product.viewCount / 1000).toFixed(1)}K` : product.viewCount}
                  </span>
                </div>

                {/* Image */}
                <Link href={`/products/${product.id}`}>
                  <div className="aspect-square bg-black/40 flex items-center justify-center p-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-16 h-16 bg-white/5 flex items-center justify-center">
                        <span className="text-white/10 text-3xl">🎮</span>
                      </div>
                    )}
                  </div>
                </Link>

                {/* Info */}
                <div className="p-3 space-y-1.5">
                  <Link href={`/products/${product.id}`}>
                    <div>
                      <div className="text-[8px] font-mono text-white/25 uppercase">{product.brand}</div>
                      <div className="text-[11px] font-bold text-white/70 group-hover:text-white transition-colors line-clamp-2 leading-tight"
                        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                        {product.name}
                      </div>
                    </div>
                  </Link>

                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-primary text-primary" />
                    <span className="text-[9px] font-mono text-white/40">{Number(product.rating).toFixed(1)}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono font-black text-sm text-primary">
                      {product.price.toLocaleString("tr-TR")} ₺
                    </span>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="flex items-center gap-1 px-2 py-1 text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all"
                      style={{ clipPath: clip(4), background: "rgba(0,255,65,0.15)", border: "1px solid rgba(0,255,65,0.3)", color: "#00ff41" }}>
                      <ShoppingCart className="h-2.5 w-2.5" />
                      Ekle
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
