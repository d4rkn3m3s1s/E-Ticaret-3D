import { motion } from "framer-motion";
import { ShoppingCart, CreditCard, Package, Check } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const STEPS = [
  { icon: ShoppingCart, label: "Sepet" },
  { icon: CreditCard, label: "Ödeme" },
  { icon: Package, label: "Teslimat" },
  { icon: Check, label: "Tamamlandı" },
];

interface Props {
  currentStep: number;
}

export function CheckoutProgress({ currentStep }: Props) {
  return (
    <div className="flex items-center justify-between relative">
      {/* Progress line */}
      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-white/5 z-0" />
      <motion.div className="absolute left-0 top-1/2 -translate-y-1/2 h-px bg-primary z-0 origin-left"
        style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />

      {STEPS.map((step, i) => {
        const done = i < currentStep;
        const active = i === currentStep;
        const future = i > currentStep;

        return (
          <div key={step.label} className="flex flex-col items-center gap-2 z-10">
            <div className={`w-9 h-9 flex items-center justify-center border transition-all`}
              style={{
                clipPath: clip(5),
                borderColor: done ? "rgba(0,255,65,0.6)" : active ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
                background: done ? "rgba(0,255,65,0.2)" : active ? "rgba(0,255,65,0.1)" : "rgba(0,0,0,0.5)",
                boxShadow: active ? "0 0 15px rgba(0,255,65,0.2)" : "none",
              }}>
              {done ? (
                <Check className="h-4 w-4 text-primary" />
              ) : (
                <step.icon className={`h-4 w-4 ${active ? "text-primary" : "text-white/20"}`} />
              )}
            </div>
            <span className={`text-[8px] font-mono uppercase tracking-wider ${active ? "text-primary" : done ? "text-white/40" : "text-white/15"}`}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
