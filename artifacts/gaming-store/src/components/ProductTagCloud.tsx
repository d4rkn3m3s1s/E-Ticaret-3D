import { motion } from "framer-motion";
import { useLocation } from "wouter";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TAGS = [
  { label: "RTX 40 Serisi", count: 24, hot: true },
  { label: "Ryzen 9000", count: 18, hot: true },
  { label: "OLED Monitör", count: 11 },
  { label: "Gen5 NVMe", count: 32 },
  { label: "DDR5 RAM", count: 45 },
  { label: "240Hz+", count: 27 },
  { label: "4K Gaming", count: 19 },
  { label: "Mini ITX", count: 8 },
  { label: "RGB", count: 67 },
  { label: "PCIe 5.0", count: 14 },
  { label: "1000W+", count: 9 },
  { label: "AIO Soğutucu", count: 22 },
  { label: "Mekanik Klavye", count: 38 },
  { label: "Wireless Fare", count: 29 },
  { label: "7.1 Kulaklık", count: 16 },
];

interface Props {
  title?: string;
}

export function ProductTagCloud({ title = "POPÜLER ETİKETLER" }: Props) {
  const [, setLocation] = useLocation();

  return (
    <div className="space-y-3">
      <div className="text-[8px] font-mono text-white/15 uppercase tracking-widest">{title}</div>
      <div className="flex flex-wrap gap-2">
        {TAGS.map((tag, i) => (
          <motion.button
            key={tag.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => setLocation(`/search?q=${encodeURIComponent(tag.label)}`)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-white/6 hover:border-primary/25 hover:bg-primary/4 bg-white/1 transition-all"
            style={{ clipPath: clip(5) }}
          >
            {tag.hot && <span className="text-[6px]">🔥</span>}
            <span className="text-[8px] font-mono text-white/35 hover:text-white/60 transition-colors">{tag.label}</span>
            <span className="text-[6px] font-mono text-white/15 border border-white/8 px-1"
              style={{ clipPath: clip(2) }}>{tag.count}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
