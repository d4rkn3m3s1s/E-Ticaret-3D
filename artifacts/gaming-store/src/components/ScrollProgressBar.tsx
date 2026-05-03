import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  color?: string;
  height?: number;
  zIndex?: number;
}

export function ScrollProgressBar({ color = "#00ff41", height = 2, zIndex = 100 }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const el = document.documentElement;
      const scrolled = el.scrollTop || document.body.scrollTop;
      const total = el.scrollHeight - el.clientHeight;
      setProgress(total > 0 ? (scrolled / total) * 100 : 0);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 pointer-events-none" style={{ zIndex, height }}>
      <motion.div
        className="h-full"
        style={{ width: `${progress}%`, background: color, boxShadow: `0 0 8px ${color}80` }}
        transition={{ duration: 0.05 }}
      />
    </div>
  );
}
