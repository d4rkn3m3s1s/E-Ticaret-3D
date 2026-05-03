import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GlowBorderCardProps {
  children: ReactNode;
  color?: string;
  className?: string;
  animated?: boolean;
  clipSize?: number;
}

export function GlowBorderCard({ children, color = "#00ff41", className = "", animated = true, clipSize = 10 }: GlowBorderCardProps) {
  const clip = `polygon(0 0,calc(100% - ${clipSize}px) 0,100% ${clipSize}px,100% 100%,${clipSize}px 100%,0 calc(100% - ${clipSize}px))`;

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ clipPath: clip }}>
      {/* Animated border glow */}
      {animated && (
        <motion.div className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}30, transparent 60%)` }} />
      )}

      {/* Static border */}
      <div className="absolute inset-0 pointer-events-none border"
        style={{ borderColor: `${color}20`, clipPath: clip }} />

      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ boxShadow: `inset 0 0 30px ${color}08` }} />

      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-4 h-4 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-0.5" style={{ background: color, opacity: 0.6 }} />
        <div className="absolute top-0 left-0 h-full w-0.5" style={{ background: color, opacity: 0.6 }} />
      </div>
      <div className="absolute bottom-0 right-0 w-4 h-4 pointer-events-none">
        <div className="absolute bottom-0 right-0 w-full h-0.5" style={{ background: color, opacity: 0.6 }} />
        <div className="absolute bottom-0 right-0 h-full w-0.5" style={{ background: color, opacity: 0.6 }} />
      </div>

      {/* Content */}
      <div className="relative">{children}</div>
    </div>
  );
}
