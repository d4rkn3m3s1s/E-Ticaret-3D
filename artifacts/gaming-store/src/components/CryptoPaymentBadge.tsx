import { motion } from "framer-motion";
import { Shield, Zap } from "lucide-react";

interface CryptoPaymentBadgeProps {
  showTitle?: boolean;
}

const PAYMENT_METHODS = [
  { name: "Visa", color: "#1a1f71", text: "#ffffff", label: "VISA" },
  { name: "Mastercard", color: "#eb001b", text: "#ffffff", label: "MC" },
  { name: "Troy", color: "#00487c", text: "#ffffff", label: "TROY" },
  { name: "American Express", color: "#007bc1", text: "#ffffff", label: "AMEX" },
  { name: "BKM Express", color: "#f7941d", text: "#ffffff", label: "BKM" },
  { name: "PayPal", color: "#003087", text: "#ffffff", label: "PP" },
];

const SECURITY_BADGES = [
  { label: "256-bit SSL", icon: Shield },
  { label: "3D Secure", icon: Shield },
  { label: "PCI DSS", icon: Zap },
];

export function CryptoPaymentBadge({ showTitle = true }: CryptoPaymentBadgeProps) {
  return (
    <div className="space-y-3">
      {showTitle && (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-px bg-white/5" />
          <span className="text-[7px] font-mono text-white/20 uppercase tracking-widest">Güvenli Ödeme Yöntemleri</span>
          <div className="flex-1 h-px bg-white/5" />
        </div>
      )}

      {/* Payment cards */}
      <div className="flex flex-wrap gap-1.5">
        {PAYMENT_METHODS.map((method, i) => (
          <motion.div key={method.name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            title={method.name}
            className="w-10 h-6 flex items-center justify-center border border-white/8 text-[7px] font-black cursor-default hover:border-white/20 transition-colors"
            style={{
              background: `${method.color}30`,
              color: method.text,
              clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))",
            }}>
            {method.label}
          </motion.div>
        ))}
      </div>

      {/* Security badges */}
      <div className="flex gap-2 flex-wrap">
        {SECURITY_BADGES.map(({ label, icon: Icon }) => (
          <div key={label} className="flex items-center gap-1 text-[7px] font-mono text-white/25 border border-white/6 px-1.5 py-0.5"
            style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
            <Icon className="h-2 w-2 text-primary/40" />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
