import { motion } from "framer-motion";
import { ReactNode } from "react";

const clip = (s = 12) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  color?: string;
}

export function EmptyState({ icon, title, description, action, color = "#00ff41" }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      {icon && (
        <div className="w-16 h-16 flex items-center justify-center border mb-5" style={{ clipPath: clip(10), borderColor: `${color}20`, background: `${color}06` }}>
          <div style={{ color: `${color}40` }}>{icon}</div>
        </div>
      )}
      {/* Scanline effect */}
      <div className="w-px h-8 mb-5" style={{ background: `linear-gradient(180deg, transparent, ${color}40, transparent)` }} />
      <h3 className="font-mono font-black text-lg text-white/20 mb-2">{title}</h3>
      {description && <p className="text-[10px] font-mono text-white/10 mb-6 max-w-xs">{description}</p>}
      {action}
    </motion.div>
  );
}
