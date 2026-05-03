import { motion } from "framer-motion";
import { Package, Clock, Check, Truck, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const STATUS_CONFIG = {
  delivered: { label: "Teslim Edildi", color: "#00ff41", icon: Check },
  shipped:   { label: "Kargoda", color: "#00c8ff", icon: Truck },
  pending:   { label: "Hazırlanıyor", color: "#fbbf24", icon: Clock },
};

const MOCK_ORDERS = [
  { id: "TG-20249812", product: "RTX 4070 Ti Super", price: 21999, status: "delivered" as const, date: "2 gün önce" },
  { id: "TG-20248156", product: "Ryzen 7 9700X", price: 8499, status: "shipped" as const, date: "Dün" },
  { id: "TG-20247234", product: "DDR5 32GB Kit", price: 3299, status: "pending" as const, date: "Bugün" },
];

export function RecentOrdersWidget() {
  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/1">
        <div className="flex items-center gap-2">
          <Package className="h-3.5 w-3.5 text-white/20" />
          <span className="text-[8px] font-mono font-black text-white/25 uppercase tracking-widest">SON SİPARİŞLER</span>
        </div>
        <Link href="/order-tracking">
          <span className="flex items-center gap-1 text-[7px] font-mono text-white/15 hover:text-primary transition-colors">
            Hepsini gör <ArrowRight className="h-2.5 w-2.5" />
          </span>
        </Link>
      </div>

      <div className="divide-y divide-white/3">
        {MOCK_ORDERS.map((order, i) => {
          const cfg = STATUS_CONFIG[order.status];
          return (
            <motion.div key={order.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/1 transition-colors">
              <div className="w-8 h-8 flex items-center justify-center border shrink-0"
                style={{ clipPath: clip(5), borderColor: `${cfg.color}25`, background: `${cfg.color}08` }}>
                <cfg.icon className="h-3.5 w-3.5" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-bold text-white/50 truncate">{order.product}</div>
                <div className="text-[7px] font-mono text-white/15">{order.id} · {order.date}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[9px] font-mono font-black text-white/40">₺{order.price.toLocaleString()}</div>
                <div className="text-[7px] font-mono font-black" style={{ color: cfg.color }}>{cfg.label}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
