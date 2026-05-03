import { motion } from "framer-motion";
import { ShieldCheck, Truck, RefreshCw, CreditCard, Phone, Award } from "lucide-react";

const BADGES = [
  { icon: ShieldCheck, label: "Resmi Garanti", sub: "Tüm ürünler orijinal ve garantili", color: "#00ff41" },
  { icon: Truck, label: "Hızlı Kargo", sub: "1-3 iş günü / Aynı gün İST-ANK", color: "#00d4ff" },
  { icon: RefreshCw, label: "14 Gün İade", sub: "Koşulsuz iade hakkı", color: "#a78bfa" },
  { icon: CreditCard, label: "Güvenli Ödeme", sub: "SSL şifreli · 12 taksit", color: "#f59e0b" },
  { icon: Phone, label: "7/24 Destek", sub: "Teknik ve müşteri hizmetleri", color: "#ff6b00" },
  { icon: Award, label: "10 Yıllık Tecrübe", sub: "Türkiye'nin güvenilir oyuncu markası", color: "#ef4444" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberTrustBadges() {
  return (
    <section className="py-8 border-t border-white/5 bg-[#050505]">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {BADGES.map((badge, i) => {
            const Icon = badge.icon;
            return (
              <motion.div key={badge.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -2 }}
                className="flex flex-col items-center gap-2 p-3 border border-white/5 bg-white/1 hover:border-white/10 hover:bg-white/2 transition-all text-center group"
                style={{ clipPath: clip(8) }}>
                <div className="w-9 h-9 flex items-center justify-center border transition-all group-hover:scale-110"
                  style={{ clipPath: clip(5), borderColor: `${badge.color}25`, background: `${badge.color}08` }}>
                  <Icon className="h-4 w-4" style={{ color: badge.color }} />
                </div>
                <div>
                  <div className="text-[8px] font-black text-white/65 leading-tight"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{badge.label}</div>
                  <div className="text-[6px] font-mono text-white/20 mt-0.5 leading-tight">{badge.sub}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
