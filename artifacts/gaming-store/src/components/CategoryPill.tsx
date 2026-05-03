import { ReactNode } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";

const clip = (s = 20) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  label: string;
  href: string;
  icon?: ReactNode;
  color?: string;
  count?: number;
  active?: boolean;
  index?: number;
}

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function CategoryPill({ label, href, icon, color = "#00ff41", count, active = false, index = 0 }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.03 }}
    >
      <Link href={`${BASE}${href}`}>
        <div className="flex items-center gap-2 px-4 py-2 border cursor-pointer transition-all"
          style={{
            clipPath: clip(8),
            borderColor: active ? `${color}50` : "rgba(255,255,255,0.08)",
            background: active ? `${color}08` : "transparent",
          }}>
          {icon && <span style={{ color: active ? color : "rgba(255,255,255,0.3)" }}>{icon}</span>}
          <span className="text-[9px] font-mono font-black uppercase tracking-wider whitespace-nowrap"
            style={{ color: active ? color : "rgba(255,255,255,0.35)" }}>
            {label}
          </span>
          {count !== undefined && (
            <span className="text-[7px] font-mono" style={{ color: "rgba(255,255,255,0.15)" }}>({count})</span>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
