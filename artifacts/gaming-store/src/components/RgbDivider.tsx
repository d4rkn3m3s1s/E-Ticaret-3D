import { motion } from "framer-motion";

interface Props {
  className?: string;
  speed?: number;
  height?: number;
}

export function RgbDivider({ className = "", speed = 3, height = 1 }: Props) {
  return (
    <div className={`relative overflow-hidden w-full ${className}`} style={{ height: `${height}px` }}>
      <motion.div
        className="absolute inset-0 w-[200%]"
        animate={{ x: ["-50%", "0%"] }}
        transition={{ duration: speed, repeat: Infinity, ease: "linear" }}
        style={{
          background: `linear-gradient(90deg,
            rgba(0,255,65,0.8) 0%,
            rgba(0,200,255,0.8) 16.6%,
            rgba(167,139,250,0.8) 33.3%,
            rgba(251,191,36,0.8) 50%,
            rgba(0,255,65,0.8) 66.6%,
            rgba(0,200,255,0.8) 83.3%,
            rgba(167,139,250,0.8) 100%
          )`,
          filter: `blur(${height > 2 ? 1 : 0}px)`,
        }}
      />
    </div>
  );
}
