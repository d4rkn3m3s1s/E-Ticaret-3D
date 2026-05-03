import { motion } from "framer-motion";
import { Zap, Plus, ShoppingCart } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");

interface ComboItem {
  id: number;
  name: string;
  price: number;
  img?: string;
}

interface Props {
  items: ComboItem[];
  discount?: number;
}

export function ProductComboDeals({ items, discount = 5 }: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const total = items.reduce((s, i) => s + i.price, 0);
  const saved = Math.round(total * (discount / 100));
  const finalPrice = total - saved;

  const handleAdd = () => {
    const sessionId = getSessionId();
    let last = items.length - 1;
    items.forEach((item, idx) => {
      addToCartMutation.mutate(
        { data: { sessionId, productId: item.id, quantity: 1 } },
        {
          onSuccess: () => {
            if (idx === last) {
              queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
              toast({ title: `🎁 Combo Sepete Eklendi!`, description: `%${discount} indirim uygulandı · ${fmt(saved)}₺ tasarruf.` });
            }
          },
        }
      );
    });
  };

  if (items.length < 2) return null;

  return (
    <div className="border border-amber-500/20 bg-amber-500/4 overflow-hidden" style={{ clipPath: clip(12) }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-amber-500/15 bg-amber-500/6">
        <Zap className="h-3.5 w-3.5 text-amber-400" />
        <span className="text-[9px] font-mono font-black text-amber-400 uppercase tracking-wider">
          COMBO FIRSAT — %{discount} İNDİRİM
        </span>
        <div className="ml-auto font-mono font-black text-xs text-amber-400">{fmt(saved)}₺ TASARRUF</div>
      </div>

      <div className="p-4">
        {/* Items */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {items.map((item, i) => (
            <div key={item.id} className="flex items-center gap-2">
              <div className="flex items-center gap-2 p-2 border border-white/6 bg-white/2"
                style={{ clipPath: clip(5) }}>
                {item.img && (
                  <img src={item.img} alt={item.name} className="w-8 h-8 object-contain" />
                )}
                <div>
                  <div className="text-[8px] font-bold text-white/50 max-w-[100px] truncate">{item.name}</div>
                  <div className="text-[9px] font-mono text-primary">{fmt(item.price)}₺</div>
                </div>
              </div>
              {i < items.length - 1 && <Plus className="h-3 w-3 text-white/20 shrink-0" />}
            </div>
          ))}
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="text-[8px] font-mono text-white/20 mb-0.5">
              Toplam: <span className="line-through">{fmt(total)}₺</span>
            </div>
            <div className="font-mono font-black text-xl text-amber-400">{fmt(finalPrice)}₺</div>
          </div>
          <button onClick={handleAdd} disabled={addToCartMutation.isPending}
            className="flex items-center gap-2 px-5 py-2.5 font-black text-xs uppercase tracking-widest text-black transition-all disabled:opacity-50"
            style={{ clipPath: clip(8), background: "linear-gradient(135deg,#fbbf24,#f59e0b)", boxShadow: "0 0 20px rgba(251,191,36,0.2)" }}>
            <ShoppingCart className="h-3.5 w-3.5" />
            Combo Sepete Ekle
          </button>
        </div>
      </div>
    </div>
  );
}
