import { useRef, useState } from "react";
import { motion } from "framer-motion";

interface CyberGlowCardProps {
  children: React.ReactNode;
  color?: string;
  className?: string;
  glowIntensity?: number;
}

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberGlowCard({ children, color = "#00ff41", className = "", glowIntensity = 0.15 }: CyberGlowCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setGlowPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative border border-white/8 bg-[#060606] overflow-hidden transition-all duration-300 ${className}`}
      style={{
        clipPath: clip(12),
        boxShadow: hovered ? `0 0 30px ${color}15, inset 0 0 30px ${color}06` : "none",
      }}>
      {/* Dynamic glow */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: hovered ? glowIntensity : 0,
          background: `radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, ${color}20 0%, transparent 60%)`,
        }} />
      {children}
    </motion.div>
  );
}
