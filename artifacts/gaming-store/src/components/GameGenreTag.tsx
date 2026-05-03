import { motion } from "framer-motion";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

type Genre = "fps" | "rpg" | "moba" | "rts" | "mmorpg" | "sports" | "racing" | "simulation" | "strategy" | "adventure" | "horror" | "indie";

const GENRES: Record<Genre, { label: string; color: string }> = {
  fps: { label: "FPS", color: "#ff2200" },
  rpg: { label: "RPG", color: "#a78bfa" },
  moba: { label: "MOBA", color: "#00c8ff" },
  rts: { label: "RTS", color: "#f59e0b" },
  mmorpg: { label: "MMORPG", color: "#00ff41" },
  sports: { label: "SPOR", color: "#3b82f6" },
  racing: { label: "YARŞ", color: "#f97316" },
  simulation: { label: "SİMÜL.", color: "#06b6d4" },
  strategy: { label: "STRATEJİ", color: "#fbbf24" },
  adventure: { label: "MACERA", color: "#ec4899" },
  horror: { label: "KORKU", color: "#6b21a8" },
  indie: { label: "İNDİE", color: "#84cc16" },
};

interface Props {
  genre: Genre;
  size?: "xs" | "sm" | "md";
  animate?: boolean;
}

export function GameGenreTag({ genre, size = "sm", animate = false }: Props) {
  const g = GENRES[genre];
  const isXs = size === "xs";
  const isMd = size === "md";
  const textSize = isXs ? "text-[5px]" : isMd ? "text-[8px]" : "text-[6px]";
  const px = isXs ? "px-1.5 py-0.5" : isMd ? "px-3 py-1" : "px-2 py-0.5";

  return (
    <motion.div
      whileHover={animate ? { scale: 1.05 } : undefined}
      className={`inline-flex items-center ${px} border`}
      style={{ clipPath: clip(isXs ? 3 : 4), borderColor: `${g.color}35`, background: `${g.color}08` }}
    >
      <span className={`font-mono font-black uppercase tracking-widest ${textSize}`} style={{ color: g.color }}>{g.label}</span>
    </motion.div>
  );
}
