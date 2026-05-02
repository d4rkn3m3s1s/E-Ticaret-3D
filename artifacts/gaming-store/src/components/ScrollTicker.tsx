import { useEffect, useRef } from "react";

interface TickerItem {
  label: string;
  value?: string;
  color?: string;
}

interface ScrollTickerProps {
  items: TickerItem[];
  speed?: number;
  prefix?: string;
}

export function ScrollTicker({ items, speed = 40, prefix = "⚡" }: ScrollTickerProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;
    let pos = 0;
    let raf: number;
    const tick = () => {
      pos -= speed / 60;
      const half = track.scrollWidth / 2;
      if (Math.abs(pos) >= half) pos = 0;
      track.style.transform = `translateX(${pos}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [items, speed]);

  const doubled = [...items, ...items];

  return (
    <div className="relative overflow-hidden border-y border-white/5 bg-[#060606] py-2">
      <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
        style={{ background: "linear-gradient(90deg, #060606, transparent)" }} />
      <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
        style={{ background: "linear-gradient(-90deg, #060606, transparent)" }} />
      <div ref={trackRef} className="flex items-center gap-0 whitespace-nowrap will-change-transform">
        {doubled.map((item, i) => (
          <div key={i} className="flex items-center gap-4 px-6">
            <span className="text-[9px] font-mono font-black text-white/15">{prefix}</span>
            <span className="text-[10px] font-black uppercase tracking-widest"
              style={{ color: item.color ?? "rgba(255,255,255,0.35)" }}>
              {item.label}
            </span>
            {item.value && (
              <span className="text-[10px] font-mono font-black text-primary/70">{item.value}</span>
            )}
            <span className="w-px h-3 bg-white/8" />
          </div>
        ))}
      </div>
    </div>
  );
}
