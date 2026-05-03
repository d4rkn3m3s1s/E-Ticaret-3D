import { motion } from "framer-motion";
import { ShieldCheck, Truck, RotateCcw, CreditCard, Headphones, Award, Lock, Zap } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const BADGES = [
  { icon: ShieldCheck, title: "SSL Güvenli Ödeme", sub: "256-bit şifreleme", color: "#00ff41" },
  { icon: Truck, title: "Aynı Gün Kargo", sub: "15:00'e kadar siparişler", color: "#00c8ff" },
  { icon: RotateCcw, title: "14 Gün İade", sub: "Koşulsuz iade garantisi", color: "#a78bfa" },
  { icon: CreditCard, title: "12 Taksit", sub: "Faizsiz ödeme seçenekleri", color: "#fbbf24" },
  { icon: Headphones, title: "7/24 Destek", sub: "Teknik danışmanlık", color: "#f97316" },
  { icon: Award, title: "Orijinal Ürün", sub: "Yetkili distribütör", color: "#ec4899" },
  { icon: Lock, title: "Güvenli Teslimat", sub: "Sigortalı kargo", color: "#34d399" },
  { icon: Zap, title: "Hızlı Teslimat", sub: "Aynı gün veya ertesi gün", color: "#fb923c" },
];

export function TrustBadges() {
  return (
    <section className="py-8 border-y border-white/4 bg-[#050505]">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {BADGES.map(({ icon: Icon, title, sub, color }, i) => (
            <motion.div key={title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="flex flex-col items-center text-center gap-2 p-3 border border-white/4 bg-white/1 group hover:border-white/10 transition-all cursor-default"
              style={{ clipPath: clip(8) }}
            >
              <div className="w-8 h-8 flex items-center justify-center border group-hover:scale-110 transition-transform"
                style={{ clipPath: clip(4), borderColor: `${color}30`, background: `${color}08` }}>
                <Icon className="h-3.5 w-3.5" style={{ color }} />
              </div>
              <div>
                <div className="text-[8px] font-black text-white/50 group-hover:text-white/70 transition-colors leading-tight">{title}</div>
                <div className="text-[7px] font-mono text-white/15 mt-0.5 leading-tight">{sub}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
