import { motion } from "framer-motion";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  message?: string;
  percent?: number;
}

export function GameBoyLoader({ message = "Yükleniyor...", percent }: Props) {
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <div className="relative">
        <motion.div
          className="w-16 h-16 border-2 border-primary/30 flex items-center justify-center"
          style={{ clipPath: clip(10) }}
          animate={{ borderColor: ["rgba(0,255,65,0.3)", "rgba(0,255,65,0.8)", "rgba(0,255,65,0.3)"] }}
          transition={{ duration: 1.5, repeat: Infinity }}>
          <motion.div
            className="w-10 h-10 border-2 border-primary/40 flex items-center justify-center"
            style={{ clipPath: clip(6) }}
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
            <div className="w-2 h-2 bg-primary rounded-none" style={{ clipPath: clip(2) }} />
          </motion.div>
        </motion.div>
        {/* Corner accents */}
        {[0,1,2,3].map(i => (
          <motion.div key={i}
            className="absolute w-2 h-2"
            style={{
              top: i < 2 ? -2 : "auto",
              bottom: i >= 2 ? -2 : "auto",
              left: i % 2 === 0 ? -2 : "auto",
              right: i % 2 === 1 ? -2 : "auto",
              borderTop: i < 2 ? "1px solid rgba(0,255,65,0.5)" : undefined,
              borderBottom: i >= 2 ? "1px solid rgba(0,255,65,0.5)" : undefined,
              borderLeft: i % 2 === 0 ? "1px solid rgba(0,255,65,0.5)" : undefined,
              borderRight: i % 2 === 1 ? "1px solid rgba(0,255,65,0.5)" : undefined,
            }}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.25 }}
          />
        ))}
      </div>

      <div className="text-center">
        <div className="text-[8px] font-mono font-black text-primary/50 uppercase tracking-widest mb-1">{message}</div>
        {percent !== undefined && (
          <div className="w-32 h-0.5 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
            <motion.div className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.5 }} />
          </div>
        )}
      </div>
    </div>
  );
}
