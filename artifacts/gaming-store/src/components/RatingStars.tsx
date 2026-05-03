import { Star, StarHalf } from "lucide-react";

interface Props {
  rating: number;
  max?: number;
  size?: "xs" | "sm" | "md";
  showValue?: boolean;
  showCount?: number;
  color?: string;
}

const SIZES = { xs: "h-2.5 w-2.5", sm: "h-3.5 w-3.5", md: "h-4 w-4" };
const TEXT = { xs: "text-[7px]", sm: "text-[8px]", md: "text-[10px]" };

export function RatingStars({ rating, max = 5, size = "sm", showValue = false, showCount, color = "#fbbf24" }: Props) {
  const sz = SIZES[size];
  const tx = TEXT[size];
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = max - full - (half ? 1 : 0);

  return (
    <span className="inline-flex items-center gap-1">
      <span className="flex items-center gap-0.5">
        {Array.from({ length: full }).map((_, i) => (
          <Star key={`f${i}`} className={sz} fill={color} color={color} strokeWidth={0} />
        ))}
        {half && <StarHalf className={sz} fill={color} color={color} strokeWidth={0} />}
        {Array.from({ length: empty }).map((_, i) => (
          <Star key={`e${i}`} className={sz} fill="none" color={color} strokeWidth={1.5} style={{ opacity: 0.2 }} />
        ))}
      </span>
      {showValue && (
        <span className={`font-mono font-black ${tx}`} style={{ color }}>{rating.toFixed(1)}</span>
      )}
      {showCount !== undefined && (
        <span className={`font-mono text-white/20 ${tx}`}>({showCount})</span>
      )}
    </span>
  );
}
