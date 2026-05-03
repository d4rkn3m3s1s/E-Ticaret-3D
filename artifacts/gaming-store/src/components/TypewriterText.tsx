import { useEffect, useState } from "react";

interface Props {
  texts: string[];
  className?: string;
  color?: string;
  speed?: number;
  pause?: number;
}

export function TypewriterText({ texts, className = "", color = "#00ff41", speed = 60, pause = 2000 }: Props) {
  const [textIdx, setTextIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setBlink(b => !b), 530);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const current = texts[textIdx] ?? "";
    if (!deleting && charIdx === current.length) {
      const t = setTimeout(() => setDeleting(true), pause);
      return () => clearTimeout(t);
    }
    if (deleting && charIdx === 0) {
      setDeleting(false);
      setTextIdx(i => (i + 1) % texts.length);
      return;
    }
    const t = setTimeout(() => {
      setCharIdx(i => deleting ? i - 1 : i + 1);
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(t);
  }, [charIdx, deleting, textIdx, texts, speed, pause]);

  return (
    <span className={`font-mono ${className}`} style={{ color }}>
      {(texts[textIdx] ?? "").slice(0, charIdx)}
      <span style={{ opacity: blink ? 1 : 0 }}>|</span>
    </span>
  );
}
