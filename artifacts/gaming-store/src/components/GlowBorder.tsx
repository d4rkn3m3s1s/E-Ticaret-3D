import { ReactNode } from "react";
import { motion } from "framer-motion";

interface Props {
  children: ReactNode;
  color?: string;
  intensity?: number;
  className?: string;
  animate?: boolean;
}

export function GlowBorder({ children, color = "#00ff41", intensity = 0.3, className = "", animate = false }: Props) {
  const shadow = `0 0 20px ${color}${Math.round(intensity * 255).toString(16).padStart(2, "0")}`;

  return (
    <motion.div
      className={`relative ${className}`}
      animate={animate ? { boxShadow: [shadow, `0 0 40px ${color}${Math.round(intensity * 1.5 * 255).toString(16).padStart(2, "0")}`, shadow] } : {}}
      style={{ boxShadow: shadow }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}
