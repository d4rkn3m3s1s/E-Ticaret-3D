import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Clock, ShoppingCart, TrendingDown } from "lucide-react";
import { Link } from "wouter";

interface FlashDeal {
  id: number;
  name: string;
  brand: string;
  originalPrice: number;
  salePrice: number;
  discount: number;
  stock: number;
  totalStock: number;
  endsIn: number;
  category: string;
  hot: boolean;
}

const DEALS: FlashDeal[] = [
  { id: 1, name: "MSI RTX 4080 Super TRIO", brand: "MSI", originalPrice: 32999, salePrice: 26399, discount: 20, stock: 3, totalStock: 10, endsIn: 3600 * 2, category: "GPU", hot: true },
  { id: 2, name: "AMD Ryzen 9 7900X3D", brand: "AMD", originalPrice: 15499, salePrice: 11624, discount: 25, stock: 7, totalStock: 15, endsIn: 3600 * 6, category: "CPU", hot: false },
  { id: 3, name: "Corsair Vengeance 32GB DDR5-6400", brand: "Corsair", originalPrice: 4299, salePrice: 2999, discount: 30, stock: 12, totalStock: 20, endsIn: 3600 * 4, category: "RAM", hot: false },
  { id: 4, name: "Samsung 990 Pro 4TB NVMe", brand: "Samsung", originalPrice: 6499, salePrice: 4874, discount: 25, stock: 5, totalStock: 8, endsIn: 3600 * 1, category: "SSD", hot: true },
  { id: 5, name: "ASUS ROG Swift 32\" 4K 240Hz", brand: "ASUS", originalPrice: 17999, salePrice: 13499, discount: 25, stock: 4, totalStock: 6, endsIn: 3600 * 3, category: "Monitör", hot: false },
  { id: 6, name: "be quiet! Dark Power 13 1000W", brand: "be quiet!", originalPrice: 4799, salePrice: 3359, discount: 30, stock: 9, totalStock: 12, endsIn: 3600 * 5, category: "PSU", hot: false },
];

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function Countdown({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const id = setInterval(() => setLeft(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  const isUrgent = left < 3600;
  return (
    <span className="font-mono text-[9px] font-black" style={{ color: isUrgent ? "#ef4444" : "#00ff41" }}>
      {h > 0 && `${h}:`}{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </span>
  );
}

export function FlashDealGrid() {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 border border-primary/30">
            <Zap className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="text-xl font-black uppercase text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
              Flash Fırsatlar
            </div>
            <div className="text-[8px] font-mono text-white/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              Sınırlı stok · Süreli indirim
            </div>
          </div>
        </div>
        <Link href="/flash-sales" className="ml-auto text-[8px] font-mono text-primary/60 hover:text-primary transition-colors">
          Tümünü gör →
        </Link>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DEALS.map((deal, i) => {
          const stockPct = Math.round((deal.stock / deal.totalStock) * 100);
          return (
            <motion.div key={deal.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="relative border border-white/8 bg-[#060606] overflow-hidden group hover:border-white/15 transition-all"
              style={{ clipPath: clip(10) }}>

              {/* Hot badge */}
              {deal.hot && (
                <div className="absolute top-0 right-0 px-2 py-1 text-[7px] font-black font-mono text-black bg-primary z-10"
                  style={{ clipPath: "polygon(0 0,100% 0,100% 100%,8px 100%)" }}>
                  🔥 ÇOK SATILAN
                </div>
              )}

              {/* Discount badge */}
              <div className="absolute top-2 left-2 z-10">
                <div className="px-1.5 py-0.5 text-[9px] font-black font-mono text-white bg-red-500/90"
                  style={{ clipPath: clip(4) }}>
                  -%{deal.discount}
                </div>
              </div>

              <div className="p-4 pt-8 space-y-3">
                {/* Category + brand */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[7px] font-mono text-white/25 uppercase border border-white/8 px-1.5 py-0.5">{deal.category}</span>
                  <span className="text-[7px] font-mono text-primary/50">{deal.brand}</span>
                </div>

                {/* Name */}
                <div className="text-sm font-black text-white/80 group-hover:text-white transition-colors line-clamp-2"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {deal.name}
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {deal.salePrice.toLocaleString("tr-TR")} ₺
                  </span>
                  <span className="text-[10px] font-mono text-white/25 line-through">
                    {deal.originalPrice.toLocaleString("tr-TR")} ₺
                  </span>
                </div>

                {/* Stock bar */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[7px] font-mono text-white/25">{deal.stock} adet kaldı</span>
                    <span className="text-[7px] font-mono" style={{ color: stockPct < 40 ? "#ef4444" : "#00ff41" }}>%{stockPct}</span>
                  </div>
                  <div className="h-1 bg-white/5" style={{ clipPath: clip(3) }}>
                    <motion.div className="h-full"
                      style={{ width: `${stockPct}%`, background: stockPct < 40 ? "#ef4444" : "#00ff41" }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${stockPct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: i * 0.05 }} />
                  </div>
                </div>

                {/* Footer: timer + CTA */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5 text-white/25" />
                    <Countdown seconds={deal.endsIn} />
                  </div>
                  <button className="flex items-center gap-1 px-3 py-1.5 text-[8px] font-black uppercase text-black bg-primary hover:bg-primary/90 transition-all"
                    style={{ clipPath: clip(5), boxShadow: "0 0 12px rgba(0,255,65,0.3)", fontFamily: "'Barlow Condensed',sans-serif" }}>
                    <ShoppingCart className="h-2.5 w-2.5" /> Sepete
                  </button>
                </div>
              </div>

              {/* Hover glow */}
              <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: "radial-gradient(ellipse at 50% 0%,rgba(0,255,65,0.04),transparent 70%)" }} />
            </motion.div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="text-center pt-2">
        <Link href="/flash-sales">
          <button className="inline-flex items-center gap-2 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-primary border border-primary/30 hover:bg-primary/8 transition-all"
            style={{ clipPath: clip(8), fontFamily: "'Barlow Condensed',sans-serif" }}>
            <TrendingDown className="h-3.5 w-3.5" /> Tüm Flash Fırsatları Gör
          </button>
        </Link>
      </div>
    </div>
  );
}
