import { motion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface CartItem {
  id: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  subtotal: number;
  product?: {
    imageUrl?: string | null;
    brand?: string | null;
    originalPrice?: number | null;
  } | null;
}

interface Props {
  item: CartItem;
  index?: number;
  onQtyChange?: (id: number, qty: number) => void;
}

export function CartItemRow({ item, index = 0, onQtyChange }: Props) {
  const removeMutation = useRemoveFromCart();
  const queryClient = useQueryClient();
  const sessionId = getSessionId();

  const discount = item.product?.originalPrice && item.product.originalPrice > item.price
    ? Math.round((1 - item.price / item.product.originalPrice) * 100) : 0;

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
  }

  function updateQty(qty: number) {
    if (qty < 1) return;
    onQtyChange?.(item.id, qty);
  }

  function remove() {
    removeMutation.mutate({ itemId: item.id }, { onSuccess: invalidate });
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      transition={{ delay: index * 0.04 }}
      layout
      className="flex items-center gap-3 p-3 border border-white/6 bg-[#0a0a0a] hover:border-white/10 transition-all"
      style={{ clipPath: clip(10) }}
    >
      {/* Image */}
      <div className="w-14 h-14 shrink-0 bg-black/60 border border-white/6 overflow-hidden" style={{ clipPath: clip(6) }}>
        <img src={item.product?.imageUrl || FALLBACK}
          onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
          alt={item.productName}
          className="w-full h-full object-cover" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        {item.product?.brand && (
          <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest">{item.product.brand}</div>
        )}
        <div className="text-sm font-bold text-white/60 line-clamp-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          {item.productName}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="font-mono font-black text-sm text-primary">{item.price.toLocaleString()}₺</span>
          {discount > 0 && (
            <span className="text-[7px] font-mono text-secondary font-black">-{discount}%</span>
          )}
        </div>
      </div>

      {/* Qty controls */}
      <div className="flex items-center gap-1 shrink-0">
        <button onClick={() => updateQty(item.quantity - 1)}
          className="w-6 h-6 flex items-center justify-center border border-white/10 hover:border-white/20 transition-all"
          style={{ clipPath: clip(3) }}>
          <Minus className="h-2.5 w-2.5 text-white/30" />
        </button>
        <div className="w-8 text-center font-mono font-black text-sm text-white/60">{item.quantity}</div>
        <button onClick={() => updateQty(item.quantity + 1)}
          className="w-6 h-6 flex items-center justify-center border border-white/10 hover:border-white/20 transition-all"
          style={{ clipPath: clip(3) }}>
          <Plus className="h-2.5 w-2.5 text-white/30" />
        </button>
      </div>

      {/* Subtotal */}
      <div className="shrink-0 text-right">
        <div className="font-mono font-black text-base text-primary">{item.subtotal.toLocaleString()}₺</div>
      </div>

      {/* Remove */}
      <button onClick={remove}
        className="shrink-0 p-1.5 border border-red-500/10 hover:border-red-500/30 bg-red-500/5 hover:bg-red-500/10 transition-all"
        style={{ clipPath: clip(4) }}>
        <Trash2 className="h-3 w-3 text-red-400/50 hover:text-red-400/80 transition-colors" />
      </button>
    </motion.div>
  );
}
