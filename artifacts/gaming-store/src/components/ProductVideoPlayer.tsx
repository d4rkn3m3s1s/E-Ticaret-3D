import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, Volume2, Maximize2 } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  videoUrl?: string;
  thumbnail?: string;
  title?: string;
}

export function ProductVideoPlayer({ videoUrl, thumbnail, title = "Ürün Tanıtım Videosu" }: Props) {
  const [open, setOpen] = useState(false);

  if (!videoUrl && !thumbnail) return null;

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="relative w-full aspect-video border border-white/8 bg-black/60 overflow-hidden group"
        style={{ clipPath: clip(10) }}>
        {thumbnail && (
          <img src={thumbnail} alt={title} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
            className="w-14 h-14 flex items-center justify-center border-2 border-primary/50 bg-primary/15 group-hover:bg-primary/25 transition-all"
            style={{ clipPath: clip(8) }}>
            <Play className="h-6 w-6 text-primary fill-primary ml-0.5" />
          </motion.div>
          <span className="text-[8px] font-mono font-black text-white/40 uppercase tracking-widest">{title}</span>
        </div>
        <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-1 bg-black/70 border border-white/8"
          style={{ clipPath: clip(3) }}>
          <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
          <span className="text-[6px] font-mono text-white/30">HD 1080p</span>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-3xl mx-4 border border-white/10"
              style={{ clipPath: clip(14) }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-2.5 bg-white/2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Volume2 className="h-3 w-3 text-white/30" />
                  <span className="text-[8px] font-mono text-white/30 uppercase tracking-wider">{title}</span>
                </div>
                <button onClick={() => setOpen(false)} className="text-white/20 hover:text-white/60 transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="aspect-video bg-black flex items-center justify-center">
                {videoUrl ? (
                  <video src={videoUrl} controls autoPlay className="w-full h-full" />
                ) : (
                  <div className="text-center">
                    <Play className="h-12 w-12 text-white/10 mx-auto mb-2" />
                    <div className="text-[10px] font-mono text-white/20">Video yakında eklenecek</div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
