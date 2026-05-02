import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp } from "lucide-react";

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docH > 0 ? (scrollTop / docH) * 100 : 0);
      setShowTop(scrollTop > 400);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      {/* Scroll progress bar — fixed at very top */}
      <div className="fixed top-0 left-0 right-0 z-[100] h-[2px] bg-transparent pointer-events-none">
        <motion.div
          className="h-full origin-left"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #00ff41, rgba(0,255,65,0.6))",
            boxShadow: "0 0 8px rgba(0,255,65,0.6)",
          }}
        />
      </div>

      {/* Back to top button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-20 right-4 z-40 w-10 h-10 flex items-center justify-center border border-primary/40 bg-[#0d0d0d] hover:bg-primary/12 hover:border-primary/70 transition-all"
            style={{
              clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
              boxShadow: "0 4px 20px rgba(0,0,0,0.8), 0 0 12px rgba(0,255,65,0.1)",
            }}
            aria-label="Yukarı git"
          >
            <ChevronUp className="h-4 w-4 text-primary" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
