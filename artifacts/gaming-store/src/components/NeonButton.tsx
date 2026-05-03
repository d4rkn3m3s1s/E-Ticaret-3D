import { ReactNode } from "react";
import { motion } from "framer-motion";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type Variant = "primary" | "danger" | "ghost" | "gold" | "blue";

const VARIANTS: Record<Variant, { bg: string; border: string; text: string; glow: string }> = {
  primary: { bg: "#00ff41", border: "#00ff41", text: "#000", glow: "rgba(0,255,65,0.4)" },
  danger: { bg: "#ff2200", border: "#ff2200", text: "#fff", glow: "rgba(255,34,0,0.4)" },
  ghost: { bg: "transparent", border: "rgba(255,255,255,0.15)", text: "rgba(255,255,255,0.5)", glow: "transparent" },
  gold: { bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.4)", text: "#fbbf24", glow: "rgba(251,191,36,0.2)" },
  blue: { bg: "rgba(0,200,255,0.1)", border: "rgba(0,200,255,0.4)", text: "#00c8ff", glow: "rgba(0,200,255,0.2)" },
};

interface Props {
  children: ReactNode;
  variant?: Variant;
  size?: "xs" | "sm" | "md" | "lg";
  disabled?: boolean;
  onClick?: () => void;
  fullWidth?: boolean;
  type?: "button" | "submit";
  icon?: ReactNode;
  clipSize?: number;
}

export function NeonButton({ children, variant = "primary", size = "md", disabled, onClick, fullWidth, type = "button", icon, clipSize = 8 }: Props) {
  const v = VARIANTS[variant];
  const isSolid = variant === "primary" || variant === "danger";

  const sizes: Record<typeof size, string> = {
    xs: "px-2 py-1 text-[7px]",
    sm: "px-3 py-1.5 text-[8px]",
    md: "px-4 py-2 text-[9px]",
    lg: "px-6 py-3 text-[10px]",
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      className={`relative inline-flex items-center justify-center gap-2 font-mono font-black uppercase tracking-wider border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${sizes[size]} ${fullWidth ? "w-full" : ""}`}
      style={{
        clipPath: clip(clipSize),
        background: isSolid ? v.bg : v.bg,
        borderColor: v.border,
        color: v.text,
        boxShadow: disabled ? "none" : `0 0 16px ${v.glow}`,
      }}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </motion.button>
  );
}
