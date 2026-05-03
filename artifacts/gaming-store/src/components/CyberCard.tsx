import { ReactNode } from "react";
import { motion } from "framer-motion";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  children: ReactNode;
  className?: string;
  color?: string;
  hover?: boolean;
  glow?: boolean;
  clipSize?: number;
  onClick?: () => void;
}

export function CyberCard({ children, className = "", color, hover = true, glow = false, clipSize = 10, onClick }: Props) {
  const glowShadow = color ? `0 0 24px ${color}20` : undefined;

  return (
    <motion.div
      onClick={onClick}
      whileHover={hover ? { scale: 1.005 } : undefined}
      className={`relative border border-white/6 bg-[#080808] overflow-hidden transition-all ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{ clipPath: clip(clipSize), boxShadow: glow ? glowShadow : undefined }}
    >
      {/* Corner accents */}
      <div className="absolute top-0 right-[10px] w-[10px] h-[10px] border-t border-r border-white/6 pointer-events-none" />
      <div className="absolute bottom-0 left-[10px] w-[10px] h-[10px] border-b border-l border-white/4 pointer-events-none" />
      {/* Top glow line */}
      {color && (
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${color}30, transparent)` }} />
      )}
      {children}
    </motion.div>
  );
}
