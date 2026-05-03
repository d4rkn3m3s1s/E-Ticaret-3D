import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

interface Stat {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  color?: string;
  decimals?: number;
}

interface Props {
  stats: Stat[];
  className?: string;
}

function CountUp({ to, duration = 1.8, suffix = "", prefix = "", decimals = 0 }: { to: number; duration?: number; suffix?: string; prefix?: string; decimals?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(to * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {prefix}{val.toFixed(decimals)}{suffix}
    </span>
  );
}

export function StatCounter({ stats, className = "" }: Props) {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
      {stats.map((s, i) => (
        <motion.div key={s.label}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1 }}
          className="text-center space-y-1">
          <div className="font-mono font-black text-3xl md:text-4xl" style={{ color: s.color ?? "#00ff41" }}>
            <CountUp to={s.value} suffix={s.suffix} prefix={s.prefix} decimals={s.decimals} />
          </div>
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">{s.label}</div>
        </motion.div>
      ))}
    </div>
  );
}
