import { motion } from "framer-motion";

interface NeuralNetworkLoaderProps {
  size?: number;
  color?: string;
  label?: string;
}

export function NeuralNetworkLoader({ size = 120, color = "#00ff41", label = "Yükleniyor..." }: NeuralNetworkLoaderProps) {
  const nodes = [
    { x: 20, y: 50, layer: 0 },
    { x: 40, y: 25, layer: 1 },
    { x: 40, y: 50, layer: 1 },
    { x: 40, y: 75, layer: 1 },
    { x: 60, y: 35, layer: 2 },
    { x: 60, y: 65, layer: 2 },
    { x: 80, y: 50, layer: 3 },
  ];

  const connections = [
    [0, 1], [0, 2], [0, 3],
    [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5],
    [4, 6], [5, 6],
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width={size} height={size * 0.6} viewBox="0 0 100 60">
        {/* Connections */}
        {connections.map(([from, to], i) => {
          const f = nodes[from];
          const t = nodes[to];
          return (
            <motion.line key={i}
              x1={f.x} y1={f.y} x2={t.x} y2={t.y}
              stroke={color}
              strokeWidth="0.5"
              strokeOpacity="0.3"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: [0, 1, 0], opacity: [0, 0.4, 0] }}
              transition={{ duration: 2, delay: i * 0.15, repeat: Infinity, ease: "easeInOut" }} />
          );
        })}

        {/* Data pulses along connections */}
        {connections.slice(0, 5).map(([from, to], i) => {
          const f = nodes[from];
          const t = nodes[to];
          return (
            <motion.circle key={`pulse-${i}`} r="1.5" fill={color}
              initial={{ cx: f.x, cy: f.y, opacity: 0 }}
              animate={{ cx: [f.x, t.x], cy: [f.y, t.y], opacity: [0, 1, 0] }}
              transition={{ duration: 1.2, delay: i * 0.3, repeat: Infinity, ease: "easeInOut" }} />
          );
        })}

        {/* Nodes */}
        {nodes.map((node, i) => (
          <motion.circle key={i}
            cx={node.x} cy={node.y} r="4"
            fill={`${color}20`}
            stroke={color}
            strokeWidth="1"
            initial={{ scale: 0.8, opacity: 0.4 }}
            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, delay: i * 0.2, repeat: Infinity, ease: "easeInOut" }} />
        ))}
      </svg>
      {label && (
        <motion.span
          className="text-[9px] font-mono uppercase tracking-widest"
          style={{ color }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}>
          {label}
        </motion.span>
      )}
    </div>
  );
}
