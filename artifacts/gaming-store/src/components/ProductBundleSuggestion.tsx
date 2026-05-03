import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, ShoppingCart, Zap, Check } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface BundleItem {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
  discount?: number;
}

interface Props {
  mainProduct: BundleItem;
  accessories: BundleItem[];
}

export function ProductBundleSuggestion({ mainProduct, accessories }: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set(accessories.map(a => a.id)));
  const addToCartMutation = useAddToCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const sessionId = getSessionId();

  const selectedAccessories = accessories.filter(a => selected.has(a.id));
  const total = mainProduct.price + selectedAccessories.reduce((s, a) => s + a.price, 0);
  const savings = selectedAccessories.reduce((s, a) => s + (a.discount ?? 0), 0);

  function toggleItem(id: number) {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function addAllToCart() {
    const toAdd = [mainProduct.id, ...selectedAccessories.map(a => a.id)];
    for (const productId of toAdd) {
      await new Promise<void>(resolve => {
        addToCartMutation.mutate(
          { data: { sessionId, productId, quantity: 1 } },
          { onSettled: () => resolve() }
        );
      });
    }
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
    toast({ title: "Paket Sepete Eklendi", description: `${toAdd.length} ürün sepete eklendi!` });
  }

  if (accessories.length === 0) return null;

  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="px-4 py-2.5 border-b border-white/5 bg-primary/3">
        <div className="flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-primary/60" />
          <span className="text-[9px] font-mono font-black text-primary/60 uppercase tracking-widest">PAKET TEKLİFİ</span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* Items */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Main product */}
          <div className="flex items-center gap-2">
            <div className="w-14 h-14 border border-white/8 bg-black/50 overflow-hidden shrink-0" style={{ clipPath: clip(6) }}>
              <img src={mainProduct.imageUrl || FALLBACK} alt={mainProduct.name}
                onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                className="w-full h-full object-cover" />
            </div>
          </div>

          {accessories.map(acc => (
            <div key={acc.id} className="flex items-center gap-2">
              <Plus className="h-3.5 w-3.5 text-white/15 shrink-0" />
              <button onClick={() => toggleItem(acc.id)}
                className="relative w-14 h-14 border overflow-hidden transition-all"
                style={{ clipPath: clip(6), borderColor: selected.has(acc.id) ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.06)" }}>
                <img src={acc.imageUrl || FALLBACK} alt={acc.name}
                  onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                  className={`w-full h-full object-cover transition-opacity ${selected.has(acc.id) ? "" : "opacity-30"}`} />
                {selected.has(acc.id) && (
                  <div className="absolute inset-0 flex items-end justify-end p-1">
                    <div className="w-4 h-4 flex items-center justify-center bg-primary rounded-sm">
                      <Check className="h-2.5 w-2.5 text-black" />
                    </div>
                  </div>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Accessories list */}
        <div className="space-y-1">
          {accessories.map(acc => (
            <div key={acc.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={() => toggleItem(acc.id)}
                  className="w-3.5 h-3.5 border flex items-center justify-center shrink-0 transition-all"
                  style={{ borderColor: selected.has(acc.id) ? "rgba(0,255,65,0.6)" : "rgba(255,255,255,0.15)", background: selected.has(acc.id) ? "rgba(0,255,65,0.2)" : "transparent" }}>
                  {selected.has(acc.id) && <Check className="h-2 w-2 text-primary" />}
                </button>
                <span className="text-[9px] font-mono text-white/35">{acc.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {acc.discount && acc.discount > 0 && (
                  <span className="text-[7px] font-mono text-secondary line-through">₺{(acc.price + acc.discount).toLocaleString()}</span>
                )}
                <span className="text-[9px] font-mono font-black text-white/50">₺{acc.price.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Total + CTA */}
        <div className="pt-2 border-t border-white/5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-[7px] font-mono text-white/15">Toplam</div>
              <div className="font-mono font-black text-xl text-primary">₺{total.toLocaleString()}</div>
            </div>
            {savings > 0 && (
              <div className="text-[8px] font-mono text-secondary font-black">
                ₺{savings.toLocaleString()} tasarruf
              </div>
            )}
          </div>
          <button onClick={addAllToCart}
            className="w-full flex items-center justify-center gap-2 py-2.5 font-mono font-black text-[10px] uppercase tracking-wider text-black bg-primary hover:bg-primary/90 transition-all"
            style={{ clipPath: clip(8) }}>
            <ShoppingCart className="h-3.5 w-3.5" />
            Paketi Sepete Ekle ({selected.size + 1} ürün)
          </button>
        </div>
      </div>
    </div>
  );
}
