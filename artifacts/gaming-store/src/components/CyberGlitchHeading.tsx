import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";

interface CyberGlitchHeadingProps {
  text: string;
  color?: string;
  size?: "sm" | "md" | "lg" | "xl";
  tag?: "h1" | "h2" | "h3" | "h4" | "div";
  className?: string;
  glitchInterval?: number;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*<>[]{}|";
const SIZES: Record<string, string> = {
  sm: "text-xl",
  md: "text-2xl md:text-3xl",
  lg: "text-3xl md:text-5xl",
  xl: "text-4xl md:text-7xl",
};

function randomChar() { return CHARS[Math.floor(Math.random() * CHARS.length)]; }

export function CyberGlitchHeading({
  text,
  color = "#00ff41",
  size = "lg",
  className = "",
  glitchInterval = 3500,
}: CyberGlitchHeadingProps) {
  const [displayed, setDisplayed] = useState(text);
  const [glitching, setGlitching] = useState(false);
  const timerRef = useRef<number | null>(null);

  const runGlitch = () => {
    if (glitching) return;
    setGlitching(true);
    const chars = text.split("");
    let iteration = 0;
    const maxIter = text.length * 3;
    const id = window.setInterval(() => {
      setDisplayed(
        chars.map((c, idx) => {
          if (c === " ") return " ";
          if (idx < iteration / 3) return c;
          return randomChar();
        }).join("")
      );
      iteration++;
      if (iteration >= maxIter) {
        clearInterval(id);
        setDisplayed(text);
        setGlitching(false);
      }
    }, 30);
  };

  useEffect(() => {
    timerRef.current = window.setInterval(runGlitch, glitchInterval);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, glitchInterval]);

  return (
    <motion.div
      className={`font-black tracking-wider cursor-default select-none ${SIZES[size]} ${className}`}
      style={{ color, fontFamily: "'Barlow Condensed',sans-serif", textShadow: glitching ? `0 0 12px ${color}60` : "none" }}
      onClick={runGlitch}
      whileHover={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}>
      {displayed}
      {/* Clip decorators */}
      <motion.span
        className="inline-block ml-1 text-[0.4em] opacity-30 font-mono"
        animate={{ opacity: [0.2, 0.6, 0.2] }}
        transition={{ duration: 1.5, repeat: Infinity }}>
        ▌
      </motion.span>
    </motion.div>
  );
}
