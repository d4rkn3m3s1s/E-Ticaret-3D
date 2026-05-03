import { ProgressRing } from "./ProgressRing";

interface Props {
  score: number;
  max?: number;
  label?: string;
  size?: number;
}

function getColor(score: number, max: number) {
  const pct = score / max;
  if (pct >= 0.85) return "#00ff41";
  if (pct >= 0.7) return "#fbbf24";
  if (pct >= 0.5) return "#f97316";
  return "#ef4444";
}

export function ProductScoreRing({ score, max = 100, label = "Performans Skoru", size = 90 }: Props) {
  const color = getColor(score, max);
  return (
    <div className="flex flex-col items-center gap-2">
      <ProgressRing
        value={score}
        max={max}
        size={size}
        strokeWidth={6}
        color={color}
        label={`${score}`}
        sublabel={`/${max}`}
      />
      <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest text-center">{label}</div>
    </div>
  );
}
