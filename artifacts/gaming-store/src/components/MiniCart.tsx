import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, X, ChevronRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { useGetCart, useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");
const FALLBACK = "/images/placeholder.png";

export function MiniCart() {
  const [open, setOpen] = useState(false);
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });
  const queryClient = useQueryClient();
  const removeMutation = useRemoveFromCart();

  const items = cart?.items ?? [];
  const total = cart?.total ?? 0;
  const itemCount = items.reduce((s: number, i: any) => s + i.quantity, 0);

  const handleRemove = (itemId: number) => {
    removeMutation.mutate(
      { itemId },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) }) }
    );
  };

  return (
    <div className="fixed bottom-4 right-4 z-[160] flex flex-col items-end gap-2">
      {/* Toggle button */}
      <button onClick={() => setOpen(o => !o)}
        className="relative w-12 h-12 flex items-center justify-center border border-white/15 bg-black/90 backdrop-blur-md hover:border-primary/40 transition-all group"
        style={{ clipPath: clip(8), boxShadow: itemCount > 0 ? "0 0 20px rgba(0,255,65,0.15)" : "none" }}>
        <ShoppingCart className="h-5 w-5 text-white/50 group-hover:text-primary transition-colors" />
        {itemCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 bg-primary text-black font-mono font-black text-[8px]"
            style={{ clipPath: clip(3) }}>
            {itemCount > 9 ? "9+" : itemCount}
          </span>
        )}
      </button>

      {/* Mini cart panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ type: "spring", damping: 22 }}
            className="w-80 bg-[#0d0d0d] border border-white/12 overflow-hidden"
            style={{ clipPath: clip(14), boxShadow: "0 20px 60px rgba(0,0,0,0.9), 0 0 0 1px rgba(0,255,65,0.08)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/6">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-primary/60" />
                <span className="text-xs font-black text-white/70">SEPETİM</span>
                {itemCount > 0 && (
                  <span className="text-[8px] font-mono px-1.5 py-0.5 border border-primary/30 bg-primary/8 text-primary"
                    style={{ clipPath: clip(3) }}>{itemCount} ürün</span>
                )}
              </div>
              <button onClick={() => setOpen(false)} className="text-white/20 hover:text-white/50 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items */}
            <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {items.length === 0 ? (
                <div className="py-10 text-center">
                  <ShoppingCart className="h-8 w-8 text-white/10 mx-auto mb-2" />
                  <div className="text-[10px] font-mono text-white/20">Sepetiniz boş</div>
                </div>
              ) : (
                <div className="divide-y divide-white/4">
                  {items.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-3 p-3">
                      <div className="w-10 h-10 bg-black/40 flex items-center justify-center shrink-0 border border-white/6"
                        style={{ clipPath: clip(4) }}>
                        <img src={item.product?.imageUrl || FALLBACK} alt={item.product?.name}
                          className="max-h-full max-w-full object-contain p-0.5"
                          onError={e => { if (!e.currentTarget.src.endsWith(FALLBACK)) e.currentTarget.src = FALLBACK; }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[9px] font-bold text-white/60 line-clamp-1">{item.product?.name}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[9px] font-mono text-white/25">{item.quantity}x</span>
                          <span className="text-[9px] font-mono text-primary">{fmt(item.product?.price ?? 0)}₺</span>
                        </div>
                      </div>
                      <button onClick={() => handleRemove(item.id)}
                        className="shrink-0 w-6 h-6 flex items-center justify-center text-white/15 hover:text-secondary transition-colors"
                        disabled={removeMutation.isPending}>
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/6 p-4 space-y-3">
                {/* Free shipping progress */}
                <div>
                  {total < 5000 ? (
                    <div>
                      <div className="flex justify-between text-[8px] font-mono text-white/25 mb-1">
                        <span>Ücretsiz kargo için:</span>
                        <span className="text-primary">{fmt(5000 - total)}₺ daha</span>
                      </div>
                      <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(1) }}>
                        <motion.div className="h-full bg-primary"
                          style={{ width: `${Math.min(100, (total / 5000) * 100)}%` }}
                          initial={{ width: 0 }} animate={{ width: `${Math.min(100, (total / 5000) * 100)}%` }} />
                      </div>
                    </div>
                  ) : (
                    <div className="text-[8px] font-mono text-primary text-center">✓ Ücretsiz Kargo Kazandınız!</div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[8px] font-mono text-white/25">Toplam</div>
                    <div className="font-mono font-black text-lg text-primary">{fmt(total)}₺</div>
                  </div>
                  <Link href="/cart" onClick={() => setOpen(false)}>
                    <button className="flex items-center gap-1.5 px-4 py-2 font-black text-xs uppercase tracking-widest text-black"
                      style={{ clipPath: clip(7), background: "linear-gradient(135deg,#00ff41,#00cc33)" }}>
                      Sepete Git <ChevronRight className="h-3 w-3" />
                    </button>
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
