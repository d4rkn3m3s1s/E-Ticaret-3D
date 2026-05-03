import { motion } from "framer-motion";
import { ShoppingCart, MapPin, CreditCard, CheckCircle } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const STEPS = [
  { key: "cart", label: "Sepet", icon: ShoppingCart },
  { key: "address", label: "Adres", icon: MapPin },
  { key: "payment", label: "Ödeme", icon: CreditCard },
  { key: "confirm", label: "Onay", icon: CheckCircle },
];

interface Props {
  current: number;
  color?: string;
}

export function CheckoutSteps({ current, color = "#00ff41" }: Props) {
  return (
    <div className="relative flex items-center justify-between">
      {/* Track */}
      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-white/5" />
      <div className="absolute left-0 top-1/2 -translate-y-1/2 h-px transition-all duration-700"
        style={{ width: `${(current / (STEPS.length - 1)) * 100}%`, background: color, boxShadow: `0 0 8px ${color}60` }} />

      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const c = done || active ? color : "rgba(255,255,255,0.1)";

        return (
          <div key={step.key} className="relative flex flex-col items-center gap-2 z-10">
            <motion.div
              animate={active ? { scale: [1, 1.05, 1], boxShadow: [`0 0 0 0 ${color}30`, `0 0 0 8px ${color}10`, `0 0 0 0 ${color}00`] } : {}}
              transition={{ duration: 2, repeat: active ? Infinity : 0 }}
              className="w-9 h-9 flex items-center justify-center border"
              style={{ clipPath: clip(6), borderColor: `${c}30`, background: done || active ? `${c}10` : "rgba(5,5,5,0.8)" }}
            >
              <step.icon className="h-4 w-4" style={{ color: c }} />
            </motion.div>
            <span className="text-[7px] font-mono font-black uppercase tracking-wider"
              style={{ color: active ? c : done ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.1)" }}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
