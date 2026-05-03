const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  className?: string;
  height?: number | string;
  rounded?: boolean;
}

export function ShimmerCard({ className = "", height = 80, rounded = false }: Props) {
  return (
    <div
      className={`relative overflow-hidden bg-white/2 ${className}`}
      style={{ height: typeof height === "number" ? `${height}px` : height, clipPath: rounded ? undefined : clip(8) }}
    >
      <div
        className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite]"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.03) 50%, transparent 100%)",
        }}
      />
    </div>
  );
}
