import { motion } from "framer-motion";
import { ReactNode } from "react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
  fullWidth?: boolean;
  type?: "button" | "submit";
}

const VARIANTS = {
  primary: { bg: "#00ff41", text: "#000", border: "transparent", glow: "rgba(0,255,65,0.3)" },
  secondary: { bg: "transparent", text: "#00ff41", border: "rgba(0,255,65,0.4)", glow: "rgba(0,255,65,0.15)" },
  ghost: { bg: "rgba(255,255,255,0.04)", text: "rgba(255,255,255,0.5)", border: "rgba(255,255,255,0.1)", glow: "transparent" },
  danger: { bg: "rgba(239,68,68,0.15)", text: "#ef4444", border: "rgba(239,68,68,0.4)", glow: "rgba(239,68,68,0.15)" },
};

const SIZES = {
  sm: { py: "py-1.5", px: "px-4", text: "text-[9px]", s: 6 },
  md: { py: "py-2.5", px: "px-6", text: "text-[10px]", s: 8 },
  lg: { py: "py-3.5", px: "px-8", text: "text-xs", s: 12 },
};

export function GlowButton({ children, onClick, variant = "primary", size = "md", disabled = false, className = "", fullWidth = false, type = "button" }: Props) {
  const v = VARIANTS[variant];
  const s = SIZES[size];

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      className={`${s.py} ${s.px} ${s.text} font-mono font-black uppercase tracking-wider border transition-all disabled:opacity-40 flex items-center justify-center gap-2 ${fullWidth ? "w-full" : ""} ${className}`}
      style={{
        clipPath: clip(s.s),
        background: v.bg,
        color: v.text,
        borderColor: v.border,
        boxShadow: disabled ? "none" : `0 0 20px ${v.glow}`,
      }}
    >
      {children}
    </motion.button>
  );
}
