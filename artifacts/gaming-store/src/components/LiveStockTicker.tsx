import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingDown, TrendingUp, Minus, Activity } from "lucide-react";

interface StockItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  stock: number;
}

const INITIAL_ITEMS: StockItem[] = [
  { symbol: "RTX4090", name: "RTX 4090 24GB", price: 49999, change: -2.3, stock: 3 },
  { symbol: "RX7900", name: "RX 7900 XTX", price: 28999, change: 1.8, stock: 12 },
  { symbol: "I914K", name: "Core i9-14900K", price: 14599, change: 0.5, stock: 8 },
  { symbol: "R97950", name: "Ryzen 9 7950X", price: 17499, change: -1.1, stock: 5 },
  { symbol: "NVME2T", name: "Samsung 990 Pro 2TB", price: 4299, change: 3.2, stock: 24 },
  { symbol: "DDR564", name: "DDR5 64GB 6400MHz", price: 7899, change: -0.7, stock: 15 },
];

export function LiveStockTicker() {
  const [items, setItems] = useState<StockItem[]>(INITIAL_ITEMS);
  const [lastUpdate, setLastUpdate] = useState<Record<string, "up" | "down" | "same">>({});

  useEffect(() => {
    const id = setInterval(() => {
      setItems(prev => {
        const updates: Record<string, "up" | "down" | "same"> = {};
        const next = prev.map(item => {
          const drift = (Math.random() - 0.5) * 2;
          const newChange = Math.max(-15, Math.min(15, item.change + drift));
          const priceDiff = item.price * (drift / 100);
          const newPrice = Math.max(100, item.price + priceDiff);
          const dir = priceDiff > 0.5 ? "up" : priceDiff < -0.5 ? "down" : "same";
          updates[item.symbol] = dir;
          return { ...item, price: Math.round(newPrice), change: Math.round(newChange * 10) / 10 };
        });
        setLastUpdate(updates);
        return next;
      });
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Activity className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Canlı Stok & Fiyat</span>
        <motion.div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
          animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
      </div>

      {/* Stock rows */}
      <div className="divide-y divide-white/4">
        {items.map(item => {
          const dir = lastUpdate[item.symbol] ?? "same";
          const changeColor = item.change > 0 ? "#00ff41" : item.change < 0 ? "#ef4444" : "#60a5fa";
          const Icon = item.change > 0 ? TrendingUp : item.change < 0 ? TrendingDown : Minus;
          const stockUrgent = item.stock <= 5;

          return (
            <motion.div key={item.symbol}
              animate={{ backgroundColor: dir === "up" ? "rgba(0,255,65,0.04)" : dir === "down" ? "rgba(239,68,68,0.04)" : "transparent" }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/2 transition-colors">

              {/* Symbol */}
              <div className="w-16 shrink-0">
                <div className="text-[8px] font-black font-mono text-primary/70">{item.symbol}</div>
                <div className="text-[7px] font-mono text-white/20 truncate">{item.name}</div>
              </div>

              {/* Price */}
              <div className="flex-1">
                <AnimatePresence mode="wait">
                  <motion.div key={item.price}
                    initial={{ opacity: 0.5, y: dir === "up" ? 3 : -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[11px] font-black font-mono text-white/70"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {item.price.toLocaleString("tr-TR")} ₺
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Change */}
              <div className="flex items-center gap-1 w-14 justify-end shrink-0">
                <Icon className="h-2.5 w-2.5" style={{ color: changeColor }} />
                <span className="text-[8px] font-black font-mono" style={{ color: changeColor }}>
                  {item.change > 0 ? "+" : ""}{item.change}%
                </span>
              </div>

              {/* Stock */}
              <div className={`shrink-0 text-[7px] font-mono px-1.5 py-0.5 border ${stockUrgent ? "border-red-500/30 bg-red-500/10 text-red-400" : "border-white/8 text-white/25"}`}
                style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                {stockUrgent ? `⚡${item.stock} stok` : `${item.stock} adet`}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
