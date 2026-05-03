import { motion } from "framer-motion";

interface PixelArtIconProps {
  type?: "controller" | "sword" | "shield" | "star" | "skull";
  color?: string;
  size?: number;
  animated?: boolean;
}

const PIXEL_MAPS: Record<string, number[][]> = {
  controller: [
    [0,0,1,1,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,1,1,0],
    [1,1,0,1,0,0,0,1,1,1],
    [1,1,1,1,0,0,0,1,1,1],
    [1,1,0,1,0,1,0,1,1,1],
    [0,1,1,1,0,0,0,1,1,0],
    [0,0,1,1,1,1,1,1,0,0],
    [0,0,0,1,1,1,1,0,0,0],
  ],
  sword: [
    [0,0,0,0,0,0,0,0,1,0],
    [0,0,0,0,0,0,0,1,1,0],
    [0,0,0,0,0,0,1,1,0,0],
    [0,0,0,0,0,1,1,0,0,0],
    [0,0,0,0,1,1,0,0,0,0],
    [0,0,0,1,1,0,0,0,0,0],
    [0,1,1,1,0,0,0,0,0,0],
    [1,1,0,0,0,0,0,0,0,0],
    [1,0,0,0,0,0,0,0,0,0],
  ],
  star: [
    [0,0,0,0,1,0,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,0],
    [1,1,1,1,1,1,1,1,1,0],
    [0,1,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,0,0,0],
    [0,1,0,1,1,1,0,1,0,0],
    [1,0,0,0,1,0,0,0,1,0],
  ],
  skull: [
    [0,0,1,1,1,1,0,0,0,0],
    [0,1,1,1,1,1,1,0,0,0],
    [1,1,0,1,1,0,1,1,0,0],
    [1,1,1,1,1,1,1,1,0,0],
    [1,1,1,1,1,1,1,1,0,0],
    [0,1,0,1,1,0,1,0,0,0],
    [0,0,1,1,1,1,0,0,0,0],
  ],
  shield: [
    [0,1,1,1,1,1,1,0,0,0],
    [1,1,1,1,1,1,1,1,0,0],
    [1,1,0,0,0,0,1,1,0,0],
    [1,1,0,1,1,0,1,1,0,0],
    [0,1,1,0,0,1,1,0,0,0],
    [0,0,1,1,1,1,0,0,0,0],
    [0,0,0,1,1,0,0,0,0,0],
    [0,0,0,0,1,0,0,0,0,0],
  ],
};

export function PixelArtIcon({ type = "controller", color = "#00ff41", size = 40, animated = true }: PixelArtIconProps) {
  const map = PIXEL_MAPS[type] ?? PIXEL_MAPS.controller;
  const rows = map.length;
  const cols = Math.max(...map.map(r => r.length));
  const pixelSize = size / Math.max(rows, cols);

  return (
    <div style={{ width: size, height: size }} className="relative">
      {map.map((row, ri) =>
        row.map((pixel, ci) => {
          if (!pixel) return null;
          return (
            <motion.div key={`${ri}-${ci}`}
              style={{
                position: "absolute",
                left: ci * pixelSize,
                top: ri * pixelSize,
                width: pixelSize - 1,
                height: pixelSize - 1,
                background: color,
                boxShadow: animated ? `0 0 ${pixelSize}px ${color}60` : undefined,
              }}
              initial={animated ? { opacity: 0, scale: 0 } : undefined}
              animate={animated ? { opacity: 1, scale: 1 } : undefined}
              transition={{ delay: (ri * cols + ci) * 0.008, duration: 0.2 }} />
          );
        })
      )}
    </div>
  );
}
