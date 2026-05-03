import { motion } from "framer-motion";

interface RadarStat {
  label: string;
  value: number;
  max?: number;
  color?: string;
}

interface CyberRadarChartProps {
  stats: RadarStat[];
  title?: string;
  color?: string;
  size?: number;
}

export function CyberRadarChart({ stats, title, color = "#00ff41", size = 200 }: CyberRadarChartProps) {
  const n = stats.length;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.38;
  const levels = 4;

  const getPoint = (i: number, radius: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  };

  const gridPolygons = Array.from({ length: levels }, (_, l) => {
    const fr = (r * (l + 1)) / levels;
    return Array.from({ length: n }, (_, i) => getPoint(i, fr))
      .map(p => `${p.x},${p.y}`)
      .join(" ");
  });

  const normalizedValues = stats.map(s => Math.min(1, Math.max(0, s.value / (s.max ?? 100))));
  const dataPoints = normalizedValues.map((v, i) => getPoint(i, r * v));
  const dataPolygon = dataPoints.map(p => `${p.x},${p.y}`).join(" ");

  return (
    <div className="border border-white/8 bg-[#060606] p-4"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
      {title && (
        <div className="text-[9px] font-mono text-white/40 uppercase tracking-widest mb-3 text-center">{title}</div>
      )}
      <div className="flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Grid polygons */}
          {gridPolygons.map((pts, l) => (
            <polygon key={l} points={pts}
              fill="none"
              stroke={`${color}${Math.round((l + 1) / levels * 20).toString(16).padStart(2, "0")}`}
              strokeWidth={0.5} />
          ))}

          {/* Axis lines */}
          {stats.map((_, i) => {
            const pt = getPoint(i, r);
            return <line key={i} x1={cx} y1={cy} x2={pt.x} y2={pt.y} stroke={`${color}20`} strokeWidth={0.5} />;
          })}

          {/* Data polygon */}
          <motion.polygon
            points={dataPolygon}
            fill={`${color}18`}
            stroke={color}
            strokeWidth={1.5}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            transition={{ duration: 0.8, ease: "easeOut" }} />

          {/* Data points */}
          {dataPoints.map((pt, i) => (
            <motion.circle key={i} cx={pt.x} cy={pt.y} r={3}
              fill={color}
              initial={{ r: 0 }}
              animate={{ r: 3 }}
              transition={{ delay: i * 0.06, duration: 0.3 }} />
          ))}

          {/* Labels */}
          {stats.map((stat, i) => {
            const pt = getPoint(i, r + 18);
            const anchor = pt.x < cx - 5 ? "end" : pt.x > cx + 5 ? "start" : "middle";
            return (
              <g key={i}>
                <text x={pt.x} y={pt.y} textAnchor={anchor} dominantBaseline="middle"
                  fontSize={8} fontFamily="monospace"
                  fill={`${color}80`}>{stat.label}</text>
                <text x={pt.x} y={pt.y + 10} textAnchor={anchor} dominantBaseline="middle"
                  fontSize={7} fontFamily="monospace"
                  fill="rgba(255,255,255,0.4)">{stat.value}{stat.max ? `/${stat.max}` : "%"}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
