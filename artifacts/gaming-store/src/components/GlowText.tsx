import { ReactNode } from "react";
import { motion } from "framer-motion";

interface Props {
  children: ReactNode;
  color?: string;
  intensity?: "soft" | "medium" | "hard";
  animate?: boolean;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "span" | "div" | "p";
}

export function GlowText({ children, color = "#00ff41", intensity = "medium", animate = false, className = "", as: Tag = "span" }: Props) {
  const shadows = {
    soft: `0 0 8px ${color}40`,
    medium: `0 0 12px ${color}60, 0 0 24px ${color}20`,
    hard: `0 0 8px ${color}, 0 0 16px ${color}80, 0 0 32px ${color}40`,
  };

  return (
    <motion.span
      animate={animate ? {
        textShadow: [shadows[intensity], `0 0 4px ${color}20`, shadows[intensity]],
      } : {}}
      transition={{ duration: 3, repeat: Infinity }}
      style={{ color, textShadow: shadows[intensity] }}
      className={className}
    >
      {children}
    </motion.span>
  );
}
