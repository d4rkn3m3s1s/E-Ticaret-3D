import { motion } from "framer-motion";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type Platform = "pc" | "playstation" | "xbox" | "nintendo" | "mobile" | "vr";

const PLATFORMS: Record<Platform, { label: string; color: string; bg: string; icon: string }> = {
  pc: { label: "PC", color: "#00c8ff", bg: "rgba(0,200,255,0.08)", icon: "🖥️" },
  playstation: { label: "PlayStation", color: "#003087", bg: "rgba(0,70,200,0.12)", icon: "🎮" },
  xbox: { label: "Xbox", color: "#52b043", bg: "rgba(82,176,67,0.08)", icon: "🎮" },
  nintendo: { label: "Nintendo", color: "#e4000f", bg: "rgba(228,0,15,0.08)", icon: "🕹️" },
  mobile: { label: "Mobile", color: "#a78bfa", bg: "rgba(167,139,250,0.08)", icon: "📱" },
  vr: { label: "VR", color: "#f59e0b", bg: "rgba(245,158,11,0.08)", icon: "🥽" },
};

interface Props {
  platform: Platform;
  size?: "xs" | "sm" | "md";
  animate?: boolean;
}

export function PlatformBadge({ platform, size = "sm", animate = false }: Props) {
  const p = PLATFORMS[platform];
  const isXs = size === "xs";
  const isMd = size === "md";
  const textSize = isXs ? "text-[5px]" : isMd ? "text-[9px]" : "text-[7px]";
  const px = isXs ? "px-1.5 py-0.5" : isMd ? "px-3 py-1.5" : "px-2 py-1";

  return (
    <motion.div
      whileHover={animate ? { scale: 1.05 } : undefined}
      className={`inline-flex items-center gap-1 ${px} border shrink-0`}
      style={{ clipPath: clip(isXs ? 3 : 4), borderColor: `${p.color}30`, background: p.bg }}
    >
      <span className={isXs ? "text-[8px]" : "text-[10px]"}>{p.icon}</span>
      <span className={`font-mono font-black uppercase tracking-wider ${textSize}`} style={{ color: p.color }}>
        {p.label}
      </span>
    </motion.div>
  );
}
