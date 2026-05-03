interface Props {
  color?: string;
  size?: "xs" | "sm" | "md";
  label?: string;
}

export function PulsingDot({ color = "#00ff41", size = "sm", label }: Props) {
  const sz = size === "xs" ? "w-1.5 h-1.5" : size === "sm" ? "w-2 h-2" : "w-2.5 h-2.5";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative flex" style={{ width: size === "xs" ? 6 : size === "sm" ? 8 : 10, height: size === "xs" ? 6 : size === "sm" ? 8 : 10 }}>
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-50`}
          style={{ background: color }} />
        <span className={`relative inline-flex rounded-full ${sz}`} style={{ background: color }} />
      </span>
      {label && <span className="text-[7px] font-mono" style={{ color }}>{label}</span>}
    </span>
  );
}
