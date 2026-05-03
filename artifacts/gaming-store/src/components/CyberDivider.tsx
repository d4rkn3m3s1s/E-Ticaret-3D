interface Props {
  color?: string;
  label?: string;
  variant?: "solid" | "dashed" | "gradient";
}

export function CyberDivider({ color = "#00ff41", label, variant = "gradient" }: Props) {
  const line = variant === "gradient"
    ? `linear-gradient(90deg, transparent, ${color}30, ${color}60, ${color}30, transparent)`
    : variant === "dashed"
    ? `repeating-linear-gradient(90deg, ${color}30 0px, ${color}30 6px, transparent 6px, transparent 12px)`
    : color + "30";

  if (label) {
    return (
      <div className="flex items-center gap-3 py-2">
        <div className="flex-1 h-px" style={{ background: line }} />
        <span className="text-[7px] font-mono font-black uppercase tracking-[0.35em]" style={{ color: color + "60" }}>
          {label}
        </span>
        <div className="flex-1 h-px" style={{ background: line }} />
      </div>
    );
  }

  return <div className="h-px my-2" style={{ background: line }} />;
}
