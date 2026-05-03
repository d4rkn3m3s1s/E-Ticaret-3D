import { motion } from "framer-motion";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface BenchmarkItem {
  label: string;
  value: number;
  max?: number;
  color?: string;
  unit?: string;
}

interface Props {
  title?: string;
  items: BenchmarkItem[];
}

export function BenchmarkChart({ title = "PERFORMANS KARŞILAŞTIRMASI", items }: Props) {
  const maxVal = Math.max(...items.map(i => i.max ?? i.value));
  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="px-4 py-2.5 border-b border-white/5 bg-white/1">
        <span className="text-[7px] font-mono font-black text-white/20 uppercase tracking-widest">{title}</span>
      </div>
      <div className="p-4 space-y-3">
        {items.map((item, i) => {
          const pct = ((item.max ?? item.value) > 0 ? item.value / (item.max ?? maxVal) : 0) * 100;
          const color = item.color ?? ["#00ff41", "#00c8ff", "#a78bfa", "#fbbf24", "#f97316"][i % 5];
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-[8px] font-mono">
                <span className="text-white/30">{item.label}</span>
                <span className="font-black" style={{ color }}>
                  {item.value.toLocaleString()}{item.unit ? ` ${item.unit}` : ""}
                </span>
              </div>
              <div className="h-2 bg-white/4 overflow-hidden" style={{ clipPath: clip(3) }}>
                <motion.div className="h-full"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                  style={{ background: color, boxShadow: `0 0 8px ${color}60` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
