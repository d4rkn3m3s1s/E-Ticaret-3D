import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface CyberScrollProgressProps {
  color?: string;
  height?: number;
  position?: "top" | "bottom";
  showPercent?: boolean;
}

export function CyberScrollProgress({
  color = "#00ff41",
  height = 2,
  position = "top",
  showPercent = false,
}: CyberScrollProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const scrollTop = el.scrollTop || document.body.scrollTop;
      const scrollHeight = el.scrollHeight - el.clientHeight;
      setProgress(scrollHeight > 0 ? scrollTop / scrollHeight : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const pct = Math.round(progress * 100);

  return (
    <div
      className="fixed left-0 right-0 z-[100] pointer-events-none"
      style={{ [position]: 0 }}>
      <div style={{ height, background: "rgba(255,255,255,0.04)" }}>
        <motion.div
          style={{ height: "100%", background: `linear-gradient(90deg, ${color}60, ${color})`, transformOrigin: "left" }}
          animate={{ scaleX: progress }}
          initial={{ scaleX: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }} />
      </div>
      {showPercent && pct > 0 && pct < 100 && (
        <motion.div
          className="absolute right-2 top-1.5 text-[6px] font-black font-mono border px-1 py-0.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ color, borderColor: `${color}30`, background: `${color}10`, clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
          {pct}%
        </motion.div>
      )}
    </div>
  );
}
