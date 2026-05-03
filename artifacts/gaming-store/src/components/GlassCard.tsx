import { ReactNode } from "react";
import { motion } from "framer-motion";

interface Props {
  children: ReactNode;
  className?: string;
  blur?: number;
  opacity?: number;
  borderColor?: string;
  onClick?: () => void;
  hover?: boolean;
  animate?: boolean;
  index?: number;
}

const clip = (s = 12) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function GlassCard({ children, className = "", blur = 12, opacity = 0.04, borderColor = "rgba(255,255,255,0.08)", onClick, hover = true, animate = true, index = 0 }: Props) {
  return (
    <motion.div
      onClick={onClick}
      initial={animate ? { opacity: 0, y: 12 } : undefined}
      whileInView={animate ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      whileHover={hover ? { scale: 1.005, borderColor: "rgba(255,255,255,0.14)" } : undefined}
      className={`relative border overflow-hidden ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{
        clipPath: clip(),
        borderColor,
        backgroundColor: `rgba(255,255,255,${opacity})`,
        backdropFilter: `blur(${blur}px)`,
      }}
    >
      {children}
    </motion.div>
  );
}
