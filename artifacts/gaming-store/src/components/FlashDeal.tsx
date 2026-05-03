import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Flame, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetFeaturedProducts, useAddToCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const FALLBACK_IMAGE = "/images/placeholder.png";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

// Countdown ends in ~9 hours from page load
const END_OFFSET = 9 * 60 * 60 + 42 * 60 + 17;

export function FlashDeal() {
  const { data: featured } = useGetFeaturedProducts();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const [secs, setSecs] = useState(END_OFFSET);

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;

  // Pick first featured product with a discount (guard against non-array shapes)
  const featuredArr = Array.isArray(featured) ? featured : (featured as any)?.products ?? [];
  const deal = featuredArr.find((p: any) => p.originalPrice && p.originalPrice > p.price) ?? featuredArr[0];
  if (!deal) return null;

  const discount = deal.originalPrice
    ? Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: deal.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${deal.name} sepetinize eklendi.` });
        },
      }
    );
  };

  return (
    <div className="bg-card border border-border/60 rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-white animate-pulse" />
          <span className="font-mono font-black text-white text-sm uppercase tracking-wider">Flash Fırsat</span>
          <span className="text-[10px] font-bold bg-white/20 text-white px-1.5 py-0.5 rounded">Sınırlı Süre</span>
        </div>
      </div>

      {/* Countdown */}
      <div className="flex items-center justify-center gap-2 px-4 py-3 bg-black/30 border-b border-border/40">
        {[pad(h), pad(m), pad(s)].map((unit, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="bg-card border border-orange-500/50 rounded-lg px-3 py-1.5 min-w-[44px] text-center">
              <span className="font-mono font-black text-xl text-orange-400 tabular-nums">{unit}</span>
            </div>
            {i < 2 && <span className="font-mono font-black text-orange-400 text-xl">:</span>}
          </div>
        ))}
      </div>

      {/* Product */}
      <div className="p-4 flex flex-col flex-1 gap-3">
        <Link href={`/products/${deal.id}`}>
          <div className="relative rounded-lg bg-black/40 p-4 flex items-center justify-center h-[140px] overflow-hidden group cursor-pointer">
            {discount > 0 && (
              <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-black px-2 py-1 rounded-lg shadow-lg z-10">
                %{discount} İNDİRİM
              </div>
            )}
            <img
              src={deal.imageUrl || FALLBACK_IMAGE}
              alt={deal.name}
              className="object-contain max-h-full max-w-full drop-shadow-2xl group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.src.endsWith(FALLBACK_IMAGE)) return;
                img.src = FALLBACK_IMAGE;
              }}
            />
          </div>
        </Link>

        <div className="space-y-1">
          <p className="text-[10px] text-muted-foreground font-mono">{deal.brand}</p>
          <Link href={`/products/${deal.id}`}>
            <p className="text-xs font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 cursor-pointer">
              {deal.name}
            </p>
          </Link>
        </div>

        <div className="mt-auto space-y-2">
          {deal.originalPrice && deal.originalPrice > deal.price && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground line-through font-mono">
                {deal.originalPrice.toLocaleString("tr-TR")} ₺
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="font-black text-xl text-orange-400 font-mono">
              {deal.price.toLocaleString("tr-TR")} ₺
            </span>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending}
              className="bg-orange-500 hover:bg-orange-400 text-white font-bold text-xs px-3 shadow-[0_0_12px_rgba(249,115,22,0.4)]"
            >
              <ShoppingCart className="h-3.5 w-3.5 mr-1" />
              Sepete Al
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
