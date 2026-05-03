import { useState, ReactNode, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CyberTooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  color?: string;
  delay?: number;
}

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberTooltip({ content, children, side = "top", color = "#00ff41", delay = 300 }: CyberTooltipProps) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = () => {
    timerRef.current = setTimeout(() => setVisible(true), delay);
  };
  const hide = () => {
    clearTimeout(timerRef.current);
    setVisible(false);
  };

  const posClasses: Record<string, string> = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  type AnimVal = { opacity: number; y?: number; x?: number };
  const initAnim: Record<string, AnimVal> = {
    top: { opacity: 0, y: 4 },
    bottom: { opacity: 0, y: -4 },
    left: { opacity: 0, x: 4 },
    right: { opacity: 0, x: -4 },
  };

  return (
    <div className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide}>
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={initAnim[side]}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className={`absolute z-50 pointer-events-none whitespace-nowrap ${posClasses[side]}`}>
            <div className="border px-2.5 py-1.5 text-[8px] font-mono max-w-[200px] whitespace-normal"
              style={{
                clipPath: clip(4),
                background: `${color}10`,
                borderColor: `${color}30`,
                color: "rgba(255,255,255,0.7)",
                backdropFilter: "blur(8px)",
              }}>
              <div className="absolute top-0 inset-x-0 h-px" style={{ background: `linear-gradient(90deg,transparent,${color}60,transparent)` }} />
              {content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
