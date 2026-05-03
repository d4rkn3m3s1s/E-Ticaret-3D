import { motion } from "framer-motion";
import { X } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  label: string;
  value?: string;
  color?: string;
  onRemove?: () => void;
  onClick?: () => void;
  active?: boolean;
  size?: "xs" | "sm" | "md";
}

export function FilterChip({ label, value, color = "#00ff41", onRemove, onClick, active = false, size = "sm" }: Props) {
  const isXs = size === "xs";
  const isMd = size === "md";
  const textSize = isXs ? "text-[6px]" : isMd ? "text-[9px]" : "text-[7px]";
  const px = isXs ? "px-1.5 py-0.5" : isMd ? "px-3 py-1.5" : "px-2 py-1";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 ${px} border transition-all ${onClick ? "cursor-pointer" : ""}`}
      style={{ clipPath: clip(isXs ? 3 : 4), borderColor: active ? `${color}40` : "rgba(255,255,255,0.08)", background: active ? `${color}08` : "rgba(255,255,255,0.02)" }}
    >
      <span className={`font-mono font-black uppercase tracking-wider ${textSize}`}
        style={{ color: active ? color : "rgba(255,255,255,0.35)" }}>
        {label}{value ? `: ${value}` : ""}
      </span>
      {onRemove && (
        <button onClick={e => { e.stopPropagation(); onRemove(); }}
          className="text-white/15 hover:text-white/40 transition-colors">
          <X className={`${isXs ? "h-2 w-2" : "h-2.5 w-2.5"}`} />
        </button>
      )}
    </motion.div>
  );
}
