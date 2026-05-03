import { motion } from "framer-motion";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { Users, ShoppingBag, Star, TrendingUp, Package, Zap } from "lucide-react";

const STATS = [
  { icon: Users, label: "Aktif Üye", value: 847293, suffix: "+", color: "#00ff41", decimals: 0 },
  { icon: ShoppingBag, label: "Sipariş Tamamlandı", value: 2341876, suffix: "", color: "#00d4ff", decimals: 0 },
  { icon: Star, label: "Ortalama Puan", value: 4.87, suffix: "/5", color: "#f59e0b", decimals: 2 },
  { icon: TrendingUp, label: "Müşteri Memnuniyeti", value: 98.4, suffix: "%", color: "#a78bfa", decimals: 1 },
  { icon: Package, label: "Ürün Çeşidi", value: 12847, suffix: "+", color: "#ff6b00", decimals: 0 },
  { icon: Zap, label: "Günlük Sipariş", value: 1247, suffix: "", color: "#ef4444", decimals: 0 },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberStoreStats() {
  return (
    <section className="py-12 border-t border-white/5 bg-[#040404]">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-8">
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1">// RAKAMLARLA TEKDEN</div>
          <h2 className="text-3xl font-black uppercase" style={{ fontFamily: "'Barlow Condensed',sans-serif", color: "rgba(255,255,255,0.85)" }}>
            Güvenin Kanıtı
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {STATS.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -3, scale: 1.02 }}
                className="border border-white/5 bg-[#070707] p-4 text-center group hover:border-white/10 transition-all"
                style={{ clipPath: clip(8) }}>
                <div className="w-10 h-10 mx-auto mb-3 flex items-center justify-center border transition-all group-hover:scale-110"
                  style={{ clipPath: clip(6), borderColor: `${stat.color}25`, background: `${stat.color}08` }}>
                  <Icon className="h-4 w-4" style={{ color: stat.color }} />
                </div>
                <div className="text-xl font-black" style={{ color: stat.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  <AnimatedCounter to={stat.value} duration={1.5} suffix={stat.suffix} decimals={stat.decimals} />
                </div>
                <div className="text-[7px] font-mono text-white/25 mt-1 leading-tight">{stat.label}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
