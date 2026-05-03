import { motion } from "framer-motion";
import { Check, Package, Truck, Home, Clock } from "lucide-react";

const STEPS = [
  { key: "placed", label: "Sipariş Alındı", icon: Clock, color: "#00ff41" },
  { key: "processing", label: "Hazırlanıyor", icon: Package, color: "#00c8ff" },
  { key: "shipped", label: "Kargoda", icon: Truck, color: "#a78bfa" },
  { key: "delivered", label: "Teslim Edildi", icon: Home, color: "#fbbf24" },
];

const STATUS_INDEX: Record<string, number> = {
  placed: 0,
  processing: 1,
  shipped: 2,
  delivered: 3,
};

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  status: string;
  dates?: Partial<Record<string, string>>;
}

export function OrderTimelineStepper({ status, dates = {} }: Props) {
  const currentIdx = STATUS_INDEX[status] ?? 0;

  return (
    <div className="relative">
      {/* Track line */}
      <div className="absolute top-5 left-5 right-5 h-px bg-white/5 hidden sm:block" />
      <motion.div
        className="absolute top-5 left-5 h-px hidden sm:block"
        initial={{ width: 0 }}
        animate={{ width: `${(currentIdx / (STEPS.length - 1)) * (100 - (10 / STEPS.length))}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ background: "linear-gradient(90deg, #00ff41, #00c8ff)" }}
      />

      <div className="grid grid-cols-4 gap-2">
        {STEPS.map((step, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          const color = done || active ? step.color : "rgba(255,255,255,0.1)";

          return (
            <div key={step.key} className="flex flex-col items-center gap-2 text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="relative w-10 h-10 flex items-center justify-center border z-10"
                style={{ clipPath: clip(6), borderColor: `${color}30`, background: done || active ? `${color}10` : "rgba(0,0,0,0.4)" }}
              >
                {done ? (
                  <Check className="h-4 w-4" style={{ color }} />
                ) : (
                  <step.icon className="h-4 w-4" style={{ color: active ? color : "rgba(255,255,255,0.1)" }} />
                )}
                {active && (
                  <motion.div className="absolute inset-0"
                    animate={{ opacity: [0.4, 0.1, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{ background: `${color}20`, clipPath: clip(6) }} />
                )}
              </motion.div>
              <div>
                <div className="text-[7px] font-mono font-black uppercase tracking-wider" style={{ color: active ? color : done ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.12)" }}>
                  {step.label}
                </div>
                {dates[step.key] && (
                  <div className="text-[6px] font-mono text-white/15">{dates[step.key]}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
