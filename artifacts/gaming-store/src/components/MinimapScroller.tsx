import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export function MinimapScroller() {
  const [scrollPct, setScrollPct] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function update() {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) { setVisible(false); return; }
      setVisible(true);
      setScrollPct(window.scrollY / total);
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed right-2 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-center gap-1.5">
      <div className="w-0.5 h-20 bg-white/5 relative overflow-hidden rounded-full">
        <motion.div
          className="w-full bg-primary/60 rounded-full absolute"
          style={{ top: `${scrollPct * 80}%`, height: "8px", boxShadow: "0 0 6px rgba(0,255,65,0.5)" }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
      </div>
      <div className="text-[6px] font-mono text-white/10">{Math.round(scrollPct * 100)}%</div>
    </div>
  );
}
