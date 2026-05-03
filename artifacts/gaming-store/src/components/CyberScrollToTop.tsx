import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp } from "lucide-react";

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.round((scrollY / docH) * 100) : 0;
      setProgress(pct);
      setVisible(scrollY > 400);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          onClick={scrollToTop}
          className="fixed bottom-4 right-4 z-40 w-11 h-11 flex items-center justify-center border border-white/10 bg-[#060606]/90 backdrop-blur group"
          style={{ clipPath: clip(6) }}>

          {/* Progress ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 44 44">
            <circle cx={22} cy={22} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={2} />
            <circle cx={22} cy={22} r={r} fill="none" stroke="#00ff41" strokeWidth={2}
              strokeDasharray={circ} strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 0.3s ease" }} />
          </svg>

          <ChevronUp className="h-4 w-4 text-white/40 group-hover:text-primary transition-colors relative z-10" />

          {/* Percentage tooltip */}
          <div className="absolute right-full mr-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="border border-white/10 bg-[#080808] px-2 py-0.5 text-[7px] font-mono text-primary whitespace-nowrap"
              style={{ clipPath: clip(3) }}>
              {progress}%
            </div>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
