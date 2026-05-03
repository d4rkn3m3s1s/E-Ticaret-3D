import { useEffect, useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@!%";

interface Props {
  text: string;
  className?: string;
  color?: string;
  autoPlay?: boolean;
  duration?: number;
}

export function GlitchText({ text, className = "", color = "#00ff41", autoPlay = true, duration = 800 }: Props) {
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  function glitch() {
    const start = Date.now();
    let frame = 0;
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      frame++;
      const progress = (Date.now() - start) / duration;
      setDisplay(
        text.split("").map((ch, i) => {
          if (ch === " ") return " ";
          if (progress > i / text.length) return ch;
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        }).join("")
      );
      if (progress >= 1) {
        clearInterval(intervalRef.current);
        setDisplay(text);
      }
    }, 40);
  }

  useEffect(() => {
    if (autoPlay) glitch();
    return () => clearInterval(intervalRef.current);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span className={`font-mono ${className}`} style={{ color }} onMouseEnter={glitch}>
      {display}
    </span>
  );
}
