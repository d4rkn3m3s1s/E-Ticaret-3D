import { motion } from "framer-motion";

interface Props {
  color?: string;
  size?: number;
  speed?: number;
  className?: string;
}

export function PulsingOrb({ color = "#00ff41", size = 300, speed = 6, className = "" }: Props) {
  return (
    <div className={`pointer-events-none absolute ${className}`} style={{ width: size, height: size }}>
      <motion.div
        className="w-full h-full rounded-full"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.12, 0.2, 0.12],
        }}
        transition={{ duration: speed, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: `radial-gradient(circle, ${color}30 0%, ${color}08 50%, transparent 70%)`,
          filter: "blur(30px)",
        }}
      />
    </div>
  );
}
