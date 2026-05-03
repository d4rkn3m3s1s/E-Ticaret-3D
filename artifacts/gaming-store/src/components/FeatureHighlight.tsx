import { motion } from "framer-motion";
import { ReactNode } from "react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Feature {
  icon: ReactNode;
  label: string;
  description: string;
  color: string;
}

interface Props {
  features: Feature[];
  columns?: 2 | 3 | 4;
}

export function FeatureHighlight({ features, columns = 3 }: Props) {
  const gridCols = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 lg:grid-cols-4",
  }[columns];

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {features.map((f, i) => (
        <motion.div key={f.label}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="group relative p-5 border border-white/5 bg-[#080808] hover:border-white/10 transition-all overflow-hidden"
          style={{ clipPath: clip(12) }}>
          {/* Hover glow */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 0 0, ${f.color}08, transparent 70%)` }} />
          {/* Bottom line */}
          <div className="absolute bottom-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: `linear-gradient(90deg, transparent, ${f.color}40, transparent)` }} />

          <div className="w-10 h-10 flex items-center justify-center border mb-3"
            style={{ clipPath: clip(6), borderColor: `${f.color}25`, background: `${f.color}08` }}>
            <span style={{ color: f.color }}>{f.icon}</span>
          </div>
          <div className="font-mono font-black text-sm text-white/60 mb-1">{f.label}</div>
          <div className="text-[9px] font-mono text-white/20 leading-relaxed">{f.description}</div>
        </motion.div>
      ))}
    </div>
  );
}
