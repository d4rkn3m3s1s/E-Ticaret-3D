import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  title: string;
  subtitle?: string;
  tag?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  color?: string;
  icon?: ReactNode;
  rightContent?: ReactNode;
  animate?: boolean;
}

export function SectionHeader({ title, subtitle, tag, viewAllHref, viewAllLabel = "Tümünü Gör", color = "#00ff41", icon, rightContent, animate = true }: Props) {
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 8 } : {}}
      whileInView={animate ? { opacity: 1, y: 0 } : {}}
      viewport={{ once: true }}
      className="flex items-center justify-between gap-4 mb-5"
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Left accent */}
        <div className="w-0.5 h-8 shrink-0" style={{ background: `linear-gradient(to bottom, ${color}, ${color}20)` }} />

        <div className="min-w-0">
          {tag && (
            <div className="text-[6px] font-mono font-black uppercase tracking-[0.3em] mb-0.5" style={{ color: `${color}70` }}>
              /// {tag}
            </div>
          )}
          <div className="flex items-center gap-2">
            {icon && <span style={{ color }}>{icon}</span>}
            <h2 className="font-mono font-black text-xl text-white/70 leading-tight tracking-tight truncate">
              {title}
            </h2>
          </div>
          {subtitle && <div className="text-[8px] font-mono text-white/20 mt-0.5 leading-relaxed">{subtitle}</div>}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightContent}
        {viewAllHref && (
          <Link href={viewAllHref}>
            <motion.div whileHover={{ x: 2 }}
              className="flex items-center gap-1 text-[8px] font-mono font-black uppercase tracking-wider px-3 py-1.5 border hover:border-primary/30 transition-all cursor-pointer"
              style={{ clipPath: clip(4), borderColor: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.35)" }}>
              {viewAllLabel}
              <ArrowRight className="h-3 w-3" />
            </motion.div>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
