import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CyberLoadingScreenProps {
  show: boolean;
  onComplete?: () => void;
  duration?: number;
}

const LOADING_LINES = [
  "TEKDEN_OS başlatılıyor...",
  "Güvenlik modülleri yükleniyor...",
  "Ürün veritabanına bağlanılıyor...",
  "Cache optimize ediliyor...",
  "Kullanıcı tercihleri yükleniyor...",
  "Hazır.",
];

export function CyberLoadingScreen({ show, onComplete, duration = 2500 }: CyberLoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (!show) return;
    setProgress(0);
    setLineIndex(0);

    const interval = setInterval(() => {
      setProgress(p => {
        const next = p + (100 / (duration / 50));
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete?.(), 300);
          return 100;
        }
        return next;
      });
    }, 50);

    const lineInterval = setInterval(() => {
      setLineIndex(i => Math.min(i + 1, LOADING_LINES.length - 1));
    }, duration / LOADING_LINES.length);

    return () => {
      clearInterval(interval);
      clearInterval(lineInterval);
    };
  }, [show, duration, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black">

          {/* Scanlines */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,65,0.4) 2px,rgba(0,255,65,0.4) 4px)" }} />

          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-12">
            <div className="text-[8px] font-mono text-primary/40 uppercase tracking-[0.8em] mb-2">/// TEKDEN</div>
            <div className="text-5xl font-black font-mono text-white tracking-widest"
              style={{ fontFamily: "'Barlow Condensed',sans-serif", textShadow: "0 0 40px rgba(0,255,65,0.3)" }}>
              GAMING
            </div>
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-[8px] font-mono text-primary/60 uppercase tracking-[0.4em] mt-2">
              STORE
            </motion.div>
          </motion.div>

          {/* Terminal log */}
          <div className="font-mono text-[8px] text-primary/50 mb-8 text-center space-y-0.5 h-10">
            {LOADING_LINES.slice(0, lineIndex + 1).map((line, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: i === lineIndex ? 1 : 0.4, x: 0 }}
                className="flex items-center gap-2">
                <span className="text-primary/30">{">"}</span>
                <span>{line}</span>
                {i === lineIndex && (
                  <motion.span className="inline-block w-1.5 h-3 bg-primary"
                    animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }} />
                )}
              </motion.div>
            ))}
          </div>

          {/* Progress bar */}
          <div className="w-64">
            <div className="h-0.5 bg-white/5 overflow-hidden">
              <motion.div className="h-full relative overflow-hidden"
                style={{ width: `${progress}%`, background: "linear-gradient(90deg,#00ff41,#00d4ff)" }}>
                <motion.div className="absolute inset-y-0 w-8"
                  style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.5),transparent)" }}
                  animate={{ x: ["-32px", "256px"] }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
              </motion.div>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[7px] font-mono text-white/15">Yükleniyor</span>
              <span className="text-[7px] font-mono text-primary/60">{Math.round(progress)}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
