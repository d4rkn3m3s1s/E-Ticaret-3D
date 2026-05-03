import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingCart, Star, ChevronRight, Truck, Shield, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface Props {
  productId: number | null;
  onClose: () => void;
}

export function QuickViewModal({ productId, onClose }: Props) {
  const { data: product, isLoading } = useGetProduct(productId ?? 0, {
    query: { enabled: !!productId, queryKey: ["product-qv", productId] } as any,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!product) return;
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: qty } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "✓ Sepete Eklendi!", description: product.name });
          setAdded(true); setTimeout(() => setAdded(false), 2200);
        },
      }
    );
  };

  const fmt = (n: number) => n.toLocaleString("tr-TR");
  const discount = product?.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  return (
    <AnimatePresence>
      {productId && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200]"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", damping: 22, stiffness: 280 }}
            className="fixed inset-0 z-[201] flex items-center justify-center p-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-full max-w-2xl bg-[#0b0b0b] border border-white/10 overflow-hidden relative"
              style={{ clipPath: clip(18) }}>
              <div className="absolute top-0 left-0 right-0 h-[1px]"
                style={{ background: "linear-gradient(90deg,transparent,rgba(0,255,65,0.5),transparent)" }} />
              <button onClick={onClose}
                className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center border border-white/10 bg-white/4 hover:border-white/30 transition-colors"
                style={{ clipPath: clip(4) }}>
                <X className="h-4 w-4 text-white/50" />
              </button>

              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
              ) : product ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                  <div className="relative bg-[#070707] flex items-center justify-center p-8 border-b sm:border-b-0 sm:border-r border-white/6"
                    style={{ minHeight: 280 }}>
                    <div className="absolute inset-0 pointer-events-none opacity-15"
                      style={{ backgroundImage: "linear-gradient(rgba(0,255,65,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,0.08) 1px,transparent 1px)", backgroundSize: "24px 24px" }} />
                    {discount > 0 && (
                      <div className="absolute top-3 left-3 font-mono font-black text-xl text-primary"
                        style={{ textShadow: "0 0 20px rgba(0,255,65,0.4)" }}>%{discount}</div>
                    )}
                    <img src={product.imageUrl || FALLBACK} alt={product.name}
                      className="max-h-52 w-full object-contain relative z-10"
                      style={{ filter: "drop-shadow(0 10px 30px rgba(0,255,65,0.1))" }}
                      onError={e => { if (!e.currentTarget.src.endsWith(FALLBACK)) e.currentTarget.src = FALLBACK; }}
                    />
                  </div>

                  <div className="p-6 flex flex-col gap-4">
                    <div>
                      <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider mb-1">{product.brand}</div>
                      <h3 className="font-black text-lg text-white leading-tight mb-2"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-white/10"}`} />
                          ))}
                        </div>
                        <span className="text-[9px] font-mono text-white/25">({product.reviewCount})</span>
                      </div>
                    </div>

                    <div className="flex items-end gap-3">
                      <div className="font-mono font-black text-2xl text-primary"
                        style={{ textShadow: "0 0 15px rgba(0,255,65,0.25)" }}>
                        {fmt(product.price)}₺
                      </div>
                      {product.originalPrice && (
                        <div className="text-white/25 line-through font-mono text-sm mb-0.5">{fmt(product.originalPrice)}₺</div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => setQty(q => Math.max(1, q - 1))}
                        className="w-8 h-8 border border-white/10 flex items-center justify-center hover:border-white/30 transition-colors font-mono font-black text-white/50 hover:text-white"
                        style={{ clipPath: clip(4) }}>−</button>
                      <span className="w-8 text-center font-mono font-black text-white">{qty}</span>
                      <button onClick={() => setQty(q => Math.min(10, q + 1))}
                        className="w-8 h-8 border border-white/10 flex items-center justify-center hover:border-white/30 transition-colors font-mono font-black text-white/50 hover:text-white"
                        style={{ clipPath: clip(4) }}>+</button>
                      <span className="text-[9px] font-mono text-white/25 ml-1">
                        {product.stock > 0 ? `${product.stock} stok` : "Tükendi"}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={handleAdd} disabled={addToCartMutation.isPending || product.stock === 0}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 font-black text-xs uppercase tracking-widest text-black transition-all disabled:opacity-40"
                        style={{ clipPath: clip(8), background: "linear-gradient(135deg,#00ff41,#00cc33)", boxShadow: "0 0 15px rgba(0,255,65,0.2)" }}>
                        <ShoppingCart className="h-3.5 w-3.5" />
                        {added ? "Eklendi!" : "Sepete Ekle"}
                      </button>
                    </div>

                    <div className="flex items-center gap-3 pt-3 border-t border-white/5">
                      {[{ icon: Truck, l: "Ücretsiz Kargo" }, { icon: Shield, l: "2 Yıl Garanti" }, { icon: RotateCcw, l: "14 Gün İade" }].map(({ icon: Icon, l }) => (
                        <div key={l} className="flex items-center gap-1 text-[8px] font-mono text-white/25">
                          <Icon className="h-2.5 w-2.5 text-primary/40" />{l}
                        </div>
                      ))}
                    </div>

                    <Link href={`/products/${product.id}`} onClick={onClose}>
                      <button className="w-full flex items-center justify-center gap-1.5 py-2 border border-white/8 text-white/30 hover:border-primary/30 hover:text-primary text-[9px] font-mono uppercase tracking-wider transition-all"
                        style={{ clipPath: clip(6) }}>
                        Ürün Detayına Git <ChevronRight className="h-3 w-3" />
                      </button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center text-white/25 font-mono text-sm">Ürün bulunamadı</div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
