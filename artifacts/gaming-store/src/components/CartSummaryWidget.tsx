import { motion } from "framer-motion";
import { ShoppingCart, ArrowRight, Zap } from "lucide-react";
import { Link } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

export function CartSummaryWidget() {
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });

  if (!cart || cart.itemCount === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="border border-primary/15 bg-[#080808] overflow-hidden"
      style={{ clipPath: clip(10) }}
    >
      <div className="px-4 py-2.5 border-b border-white/5 bg-primary/4 flex items-center gap-2">
        <ShoppingCart className="h-3 w-3 text-primary/60" />
        <span className="text-[8px] font-mono font-black text-primary/60 uppercase tracking-widest">SEPETİN</span>
        <div className="ml-auto w-5 h-5 flex items-center justify-center rounded-full bg-primary text-black text-[9px] font-black">
          {cart.itemCount}
        </div>
      </div>
      <div className="p-4 space-y-2">
        {cart.items.slice(0, 3).map(item => (
          <div key={item.id} className="flex items-center gap-2">
            <div className="w-8 h-8 border border-white/6 bg-black/50 overflow-hidden shrink-0" style={{ clipPath: clip(4) }}>
              <img src={FALLBACK}
                alt={item.productName}
                className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[8px] font-mono text-white/35 truncate">{item.productName}</div>
              <div className="text-[7px] font-mono text-white/15">×{item.quantity}</div>
            </div>
            <div className="text-[8px] font-mono font-black text-white/40 shrink-0">₺{item.subtotal.toLocaleString()}</div>
          </div>
        ))}
        {cart.itemCount > 3 && (
          <div className="text-[7px] font-mono text-white/15 text-center">+{cart.itemCount - 3} ürün daha</div>
        )}
        <div className="pt-2 border-t border-white/5 flex items-center justify-between">
          <span className="text-[9px] font-mono text-white/25">Toplam</span>
          <span className="font-mono font-black text-base text-primary">₺{cart.total.toLocaleString()}</span>
        </div>
        <Link href="/cart">
          <button className="w-full flex items-center justify-center gap-2 py-2 font-mono font-black text-[9px] uppercase tracking-wider text-black bg-primary hover:bg-primary/90 transition-all"
            style={{ clipPath: clip(6) }}>
            <Zap className="h-3 w-3" />
            Sepete Git
            <ArrowRight className="h-3 w-3" />
          </button>
        </Link>
      </div>
    </motion.div>
  );
}
