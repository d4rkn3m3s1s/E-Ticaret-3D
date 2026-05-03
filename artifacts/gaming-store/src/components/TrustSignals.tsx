import { motion } from "framer-motion";
import { ShieldCheck, Truck, Clock, CreditCard, HeadphonesIcon, Award, RefreshCcw, Zap } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const SIGNALS = [
  { icon: ShieldCheck, label: "Güvenli Ödeme", sub: "256-bit SSL şifreleme", color: "#00ff41" },
  { icon: Truck, label: "Hızlı Teslimat", sub: "İstanbul 1-2 iş günü", color: "#00c8ff" },
  { icon: Clock, label: "7/24 Destek", sub: "Canlı sohbet & telefon", color: "#a78bfa" },
  { icon: CreditCard, label: "12 Taksit", sub: "Tüm bankalara geçerli", color: "#fbbf24" },
  { icon: RefreshCcw, label: "14 Gün İade", sub: "Koşulsuz iade garantisi", color: "#34d399" },
  { icon: Award, label: "Orijinal Ürün", sub: "Resmi distribütör ürünler", color: "#f97316" },
  { icon: HeadphonesIcon, label: "Teknik Destek", sub: "Uzman oyun danışmanı", color: "#ec4899" },
  { icon: Zap, label: "Hızlı Sipariş", sub: "1 tık ile sepete ekle", color: "#06b6d4" },
];

interface Props {
  variant?: "strip" | "grid";
}

export function TrustSignals({ variant = "strip" }: Props) {
  if (variant === "grid") {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SIGNALS.map(({ icon: Icon, label, sub, color }, i) => (
          <motion.div key={label}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="flex flex-col items-center gap-2 p-4 border border-white/5 bg-[#080808] text-center hover:border-white/10 transition-all"
            style={{ clipPath: clip(10) }}>
            <div className="w-10 h-10 flex items-center justify-center border" style={{ clipPath: clip(6), borderColor: `${color}25`, background: `${color}08` }}>
              <Icon className="h-4.5 w-4.5" style={{ color }} />
            </div>
            <div>
              <div className="text-[9px] font-mono font-black text-white/50">{label}</div>
              <div className="text-[7px] font-mono text-white/20 mt-0.5">{sub}</div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="border-t border-b border-white/5 bg-[#050505] py-3 overflow-x-auto">
      <div className="flex items-center gap-6 min-w-max px-4 mx-auto">
        {SIGNALS.map(({ icon: Icon, label, color }, i) => (
          <motion.div key={label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-1.5 shrink-0">
            <Icon className="h-3 w-3" style={{ color }} />
            <span className="text-[8px] font-mono text-white/25">{label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
