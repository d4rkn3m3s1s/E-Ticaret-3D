interface Props {
  label: string;
  value: string;
  color?: string;
  size?: "xs" | "sm";
}

const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function SpecBadge({ label, value, color = "#00ff41", size = "sm" }: Props) {
  const isSm = size === "sm";
  return (
    <div className="inline-flex overflow-hidden border border-white/6" style={{ clipPath: clip(isSm ? 4 : 3) }}>
      <span className={`${isSm ? "px-2 py-1 text-[7px]" : "px-1.5 py-0.5 text-[6px]"} font-mono text-white/20 bg-white/3 border-r border-white/5 uppercase tracking-widest shrink-0`}>
        {label}
      </span>
      <span className={`${isSm ? "px-2 py-1 text-[8px]" : "px-1.5 py-0.5 text-[7px]"} font-mono font-black`} style={{ color }}>
        {value}
      </span>
    </div>
  );
}
