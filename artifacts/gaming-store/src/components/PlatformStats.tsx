import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Users, Package, Star, Truck } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const STATS = [
  { icon: Users, label: "Mutlu Müşteri", target: 148000, suffix: "+", color: "#00ff41", decimal: false },
  { icon: Package, label: "Ürün Çeşidi", target: 12400, suffix: "+", color: "#a78bfa", decimal: false },
  { icon: Star, label: "Ortalama Puan", target: 492, suffix: "", color: "#fbbf24", decimal: true },
  { icon: Truck, label: "Hızlı Teslimat", target: 99, suffix: "%", color: "#00c8ff", decimal: false },
];

function StatItem({ icon: Icon, label, target, suffix, color, decimal, started }: {
  icon: React.ComponentType<any>; label: string; target: number; suffix: string; color: string; decimal: boolean; started: boolean;
}) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    const duration = 2000;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * ease));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target]);

  const display = decimal
    ? (val / 100).toFixed(2)
    : val.toLocaleString("tr-TR");

  return (
    <div className="text-center p-5 border border-white/5 bg-white/1 relative overflow-hidden group hover:border-white/12 transition-colors cursor-default"
      style={{ clipPath: clip(12) }}>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{ background: `radial-gradient(ellipse at 50% 100%,${color}08,transparent 70%)` }} />
      <div className="absolute bottom-0 left-0 right-0 h-[1px]"
        style={{ background: `linear-gradient(90deg,transparent,${color}30,transparent)` }} />
      <div className="flex justify-center mb-3">
        <div className="w-9 h-9 flex items-center justify-center border border-white/6 bg-white/2"
          style={{ clipPath: clip(5) }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
      </div>
      <div className="font-mono font-black text-2xl md:text-3xl mb-1"
        style={{ color, textShadow: `0 0 20px ${color}40` }}>
        {display}{suffix}
      </div>
      <div className="text-[9px] font-mono text-white/25 uppercase tracking-wider">{label}</div>
    </div>
  );
}

export function PlatformStats() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section ref={ref} className="py-10 border-y border-white/5"
      style={{ background: "linear-gradient(135deg,#060606 0%,#0a0a0a 50%,#060606 100%)" }}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(({ icon, label, target, suffix, color, decimal }, i) => (
            <motion.div key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1, duration: 0.5 }}>
              <StatItem
                icon={icon}
                label={label}
                target={target}
                suffix={suffix}
                color={color}
                decimal={decimal}
                started={inView}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
