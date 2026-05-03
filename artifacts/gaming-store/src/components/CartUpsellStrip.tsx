import { motion } from "framer-motion";
import { Link } from "wouter";
import { Zap, ArrowRight } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const UPSELLS = [
  { label: "Termal Macun", price: 89, href: "/products", color: "#00ff41" },
  { label: "Kablo Bağı Seti", price: 49, href: "/products", color: "#00c8ff" },
  { label: "ARGB Fan Hub", price: 249, href: "/products", color: "#a78bfa" },
  { label: "SSD Montaj Kiti", price: 129, href: "/products", color: "#fbbf24" },
];

interface Props {
  cartTotal: number;
  freeShippingThreshold?: number;
}

export function CartUpsellStrip({ cartTotal, freeShippingThreshold = 5000 }: Props) {
  const remaining = freeShippingThreshold - cartTotal;

  return (
    <div className="space-y-2">
      {remaining > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 border border-primary/15 bg-primary/4 relative overflow-hidden"
          style={{ clipPath: clip(6) }}
        >
          <div className="absolute inset-0 opacity-30 pointer-events-none"
            style={{ backgroundImage: "repeating-linear-gradient(90deg,rgba(0,255,65,0.05) 0,rgba(0,255,65,0.05) 2px,transparent 2px,transparent 20px)" }} />
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-primary/60 shrink-0" />
            <span className="text-[9px] font-mono text-white/40">
              Ücretsiz kargo için{" "}
              <span className="text-primary font-black">₺{remaining.toLocaleString()}</span>
              {" "}daha ekle!
            </span>
          </div>
          <div className="mt-2 h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(1) }}>
            <motion.div
              className="h-full bg-primary"
              style={{ width: `${Math.min(100, (cartTotal / freeShippingThreshold) * 100)}%`, boxShadow: "0 0 8px rgba(0,255,65,0.4)" }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (cartTotal / freeShippingThreshold) * 100)}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}

      <div className="border border-white/5 overflow-hidden" style={{ clipPath: clip(8) }}>
        <div className="px-3 py-2 border-b border-white/4 bg-white/1">
          <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest">Bununla Birlikte Al</span>
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-white/4">
          {UPSELLS.map((item, i) => (
            <Link key={item.label} href={item.href}>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }}
                className="flex items-center justify-between px-3 py-2 hover:bg-white/2 transition-colors cursor-pointer group"
              >
                <div>
                  <div className="text-[9px] font-bold text-white/35 group-hover:text-white/55 transition-colors">{item.label}</div>
                  <div className="text-[8px] font-mono font-black" style={{ color: item.color }}>₺{item.price}</div>
                </div>
                <ArrowRight className="h-3 w-3 text-white/10 group-hover:text-white/30 transition-colors" />
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
