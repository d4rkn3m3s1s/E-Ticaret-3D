import { motion } from "framer-motion";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type BadgeVariant = "percent" | "amount" | "flash" | "clearance" | "bundle";

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; border: string; color: string; prefix: string }> = {
  percent: { bg: "rgba(255,34,0,0.12)", border: "rgba(255,34,0,0.35)", color: "#ff2200", prefix: "%" },
  amount: { bg: "rgba(0,255,65,0.08)", border: "rgba(0,255,65,0.3)", color: "#00ff41", prefix: "₺" },
  flash: { bg: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.35)", color: "#f97316", prefix: "⚡" },
  clearance: { bg: "rgba(167,139,250,0.12)", border: "rgba(167,139,250,0.3)", color: "#a78bfa", prefix: "" },
  bundle: { bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.3)", color: "#fbbf24", prefix: "" },
};

interface Props {
  value: number | string;
  variant?: BadgeVariant;
  label?: string;
  size?: "xs" | "sm" | "md" | "lg";
  pulse?: boolean;
}

export function DiscountBadge({ value, variant = "percent", label, size = "sm", pulse = false }: Props) {
  const s = VARIANT_STYLES[variant];
  const isXs = size === "xs";
  const isMd = size === "md";
  const isLg = size === "lg";
  const textSize = isXs ? "text-[6px]" : isLg ? "text-sm" : isMd ? "text-[10px]" : "text-[8px]";
  const px = isXs ? "px-1.5 py-0.5" : isLg ? "px-4 py-2" : isMd ? "px-3 py-1" : "px-2 py-0.5";

  return (
    <motion.div
      animate={pulse ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
      className={`inline-flex items-center gap-1 ${px} border font-mono font-black uppercase tracking-wider`}
      style={{ clipPath: clip(isXs ? 3 : isLg ? 7 : 4), background: s.bg, borderColor: s.border, color: s.color }}
    >
      <span className={textSize}>
        {variant === "percent" ? `-${s.prefix}${value}` :
          variant === "amount" ? `-${s.prefix}${value}` :
          variant === "flash" ? `${s.prefix} ${value}` :
          variant === "clearance" ? `CLR ${value}` :
          `PKT ${value}`}
      </span>
      {label && <span className={`${textSize} opacity-60`}>{label}</span>}
    </motion.div>
  );
}
