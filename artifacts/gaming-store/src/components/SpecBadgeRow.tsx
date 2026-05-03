import { motion } from "framer-motion";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Spec {
  label: string;
  value: string;
  color?: string;
  highlight?: boolean;
}

interface Props {
  specs: Spec[];
  wrap?: boolean;
}

export function SpecBadgeRow({ specs, wrap = true }: Props) {
  return (
    <div className={`flex ${wrap ? "flex-wrap" : "overflow-x-auto"} gap-1.5`}>
      {specs.map((spec, i) => (
        <motion.div key={spec.label}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.04 }}
          className="flex items-center gap-1 px-2 py-1 border shrink-0"
          style={{
            clipPath: clip(4),
            borderColor: spec.highlight ? `${spec.color ?? "#00ff41"}30` : "rgba(255,255,255,0.06)",
            background: spec.highlight ? `${spec.color ?? "#00ff41"}05` : "transparent",
          }}>
          <span className="text-[6px] font-mono text-white/15 uppercase tracking-wider">{spec.label}:</span>
          <span className="text-[7px] font-mono font-black"
            style={{ color: spec.highlight ? (spec.color ?? "#00ff41") : "rgba(255,255,255,0.45)" }}>
            {spec.value}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
