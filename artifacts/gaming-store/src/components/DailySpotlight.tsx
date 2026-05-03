import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Clock, Star, ShoppingCart, TrendingUp, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useGetFeaturedProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function fmt(n: number) { return n.toLocaleString("tr-TR"); }

function useCountdown() {
  const [secs, setSecs] = useState(() => {
    const now = new Date();
    const midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
    return Math.floor((midnight.getTime() - now.getTime()) / 1000);
  });
  useEffect(() => {
    const id = setInterval(() => setSecs(s => (s <= 1 ? 86400 : s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(secs / 3600).toString().padStart(2, "0");
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return { h, m, s };
}

export function DailySpotlight() {
  const { data } = useGetFeaturedProducts();
  const products = Array.isArray(data) ? data : (data as any)?.products ?? [];
  const product = products[0];
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const countdown = useCountdown();
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 18;
  const savings = product.originalPrice ? product.originalPrice - product.price : Math.round(product.price * 0.22);

  const handleAdd = () => {
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "✓ Sepete Eklendi!", description: product.name });
          setAdded(true); setTimeout(() => setAdded(false), 2200);
        },
      }
    );
  };

  return (
    <section className="py-10 border-t border-white/5 bg-[#050505]">
      <div className="container mx-auto px-4">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.35em] text-center mb-6">/// GÜNÜN YILDIZ ÜRÜNÜ</div>

        <div className="relative border overflow-hidden"
          style={{
            clipPath: clip(20),
            borderColor: "rgba(0,255,65,0.2)",
            background: "linear-gradient(135deg,#0a0a0a 0%,#0d1a0d 50%,#0a0a0a 100%)",
          }}>
          {/* Background glow */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at 30% 50%,rgba(0,255,65,0.06),transparent 60%)" }} />
          <div className="absolute top-0 left-0 right-0 h-[2px]"
            style={{ background: "linear-gradient(90deg,transparent,rgba(0,255,65,0.6),transparent)" }} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 relative">
            {/* Left — image */}
            <div className="p-8 flex items-center justify-center relative border-b md:border-b-0 md:border-r border-white/5">
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[8px] font-mono text-primary/70 uppercase tracking-widest">Sadece Bugün</span>
              </div>
              {discount > 0 && (
                <div className="absolute top-4 right-4 font-mono font-black text-2xl text-primary"
                  style={{ textShadow: "0 0 20px rgba(0,255,65,0.5)" }}>
                  %{discount}
                </div>
              )}
              <motion.img
                src={product.imageUrl || "/images/placeholder.png"}
                alt={product.name}
                className="max-h-52 object-contain"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                style={{ filter: "drop-shadow(0 20px 40px rgba(0,255,65,0.15))" }}
              />
            </div>

            {/* Right — info */}
            <div className="p-8 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 mb-3">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="font-mono text-xs text-amber-400">{product.rating.toFixed(1)}</span>
                <span className="text-white/20 text-xs">({product.reviewCount} yorum)</span>
              </div>

              <div className="text-[9px] font-mono text-white/25 uppercase mb-1">{product.brand}</div>
              <h2 className="font-black text-2xl md:text-3xl text-white mb-4 leading-tight"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                {product.name}
              </h2>

              {/* Price */}
              <div className="flex items-end gap-3 mb-4">
                <div className="font-mono font-black text-3xl text-primary"
                  style={{ textShadow: "0 0 20px rgba(0,255,65,0.3)" }}>
                  {fmt(product.price)}₺
                </div>
                {product.originalPrice && (
                  <div className="text-white/25 line-through font-mono text-lg mb-1">{fmt(product.originalPrice)}₺</div>
                )}
                {savings > 0 && (
                  <div className="px-2 py-0.5 text-[9px] font-mono font-black border border-primary/30 bg-primary/8 text-primary mb-1"
                    style={{ clipPath: clip(4) }}>
                    {fmt(savings)}₺ TASARRUF
                  </div>
                )}
              </div>

              {/* Countdown */}
              <div className="flex items-center gap-2 mb-5">
                <Clock className="h-3.5 w-3.5 text-secondary" />
                <span className="text-[9px] font-mono text-white/40">Bitiş:</span>
                {[countdown.h, countdown.m, countdown.s].map((v, i) => (
                  <span key={i}>
                    <span className="font-mono font-black text-sm px-1.5 py-0.5 border border-white/10 bg-white/4 text-white/70"
                      style={{ clipPath: clip(3) }}>{v}</span>
                    {i < 2 && <span className="text-white/20 font-mono mx-0.5">:</span>}
                  </span>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={handleAdd} disabled={addToCartMutation.isPending}
                  className="flex-1 flex items-center justify-center gap-2 py-3 font-black text-sm uppercase tracking-widest text-black transition-all disabled:opacity-50"
                  style={{ clipPath: clip(10), background: "linear-gradient(135deg,#00ff41,#00cc33)", boxShadow: "0 0 20px rgba(0,255,65,0.25)" }}>
                  {added ? <><Check className="h-4 w-4" />Eklendi!</> : <><ShoppingCart className="h-4 w-4" />Sepete Ekle</>}
                </button>
                <Link href={`/products/${product.id}`}>
                  <button className="px-4 py-3 border border-white/15 text-white/40 hover:border-primary/40 hover:text-primary transition-all text-[10px] font-black uppercase tracking-widest"
                    style={{ clipPath: clip(8) }}>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}
