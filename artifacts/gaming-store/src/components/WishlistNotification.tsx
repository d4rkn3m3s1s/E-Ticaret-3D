import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, TrendingDown, Bell, X } from "lucide-react";
import { Link } from "wouter";

interface WishlistAlert {
  id: number;
  productName: string;
  oldPrice: number;
  newPrice: number;
  discount: number;
  productId: number;
}

const SAMPLE_ALERTS: WishlistAlert[] = [
  { id: 1, productName: "RTX 4080 SUPER", oldPrice: 31999, newPrice: 27199, discount: 15, productId: 5 },
  { id: 2, productName: "AMD Ryzen 9 7950X", oldPrice: 17499, newPrice: 13124, discount: 25, productId: 12 },
];

export function WishlistNotification() {
  const [alerts, setAlerts] = useState<WishlistAlert[]>([]);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (shown) return;
    const timer = setTimeout(() => {
      setAlerts(SAMPLE_ALERTS);
      setShown(true);
    }, 7000);
    return () => clearTimeout(timer);
  }, [shown]);

  const dismiss = (id: number) => setAlerts(a => a.filter(x => x.id !== id));

  return (
    <div className="fixed bottom-24 right-4 z-50 space-y-2 max-w-[280px]">
      <AnimatePresence>
        {alerts.map(alert => (
          <motion.div key={alert.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="border border-primary/25 bg-[#080d08]/96 backdrop-blur-md shadow-2xl"
            style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>

            {/* Top accent */}
            <div className="h-0.5 w-full bg-primary/40" />

            <div className="p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="p-1 bg-primary/15 border border-primary/30">
                    <TrendingDown className="h-2.5 w-2.5 text-primary" />
                  </div>
                  <div>
                    <div className="text-[8px] font-black text-primary uppercase tracking-wider font-mono">Fiyat Düştü!</div>
                    <div className="text-[7px] font-mono text-white/30 flex items-center gap-0.5">
                      <Heart className="h-2 w-2 text-primary/50" /> Wishlist'inden
                    </div>
                  </div>
                </div>
                <button onClick={() => dismiss(alert.id)} className="p-0.5 text-white/20 hover:text-white/50 transition-colors shrink-0">
                  <X className="h-3 w-3" />
                </button>
              </div>

              <div>
                <div className="text-[10px] font-bold text-white/80 line-clamp-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {alert.productName}
                </div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-sm font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {alert.newPrice.toLocaleString("tr-TR")} ₺
                  </span>
                  <span className="text-[8px] font-mono text-white/25 line-through">
                    {alert.oldPrice.toLocaleString("tr-TR")} ₺
                  </span>
                  <span className="text-[7px] font-black text-primary/70 border border-primary/30 px-1">
                    -%{alert.discount}
                  </span>
                </div>
              </div>

              <Link href={`/products/${alert.productId}`}>
                <button className="w-full py-1.5 text-[8px] font-black uppercase tracking-wide text-black bg-primary hover:bg-primary/90 transition-all"
                  style={{
                    clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                    fontFamily: "'Barlow Condensed',sans-serif",
                  }}>
                  Ürünü Gör →
                </button>
              </Link>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
