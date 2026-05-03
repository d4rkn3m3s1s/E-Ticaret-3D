import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ZoomIn, ChevronLeft, ChevronRight, X } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface Props {
  images: string[];
  productName: string;
}

export function ProductImageGallery({ images, productName }: Props) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(false);

  const imgs = images.length ? images : [FALLBACK];

  const prev = () => setActive(i => (i - 1 + imgs.length) % imgs.length);
  const next = () => setActive(i => (i + 1) % imgs.length);

  return (
    <>
      <div className="space-y-2">
        {/* Main image */}
        <div className="relative aspect-square border border-white/8 bg-black/60 overflow-hidden group"
          style={{ clipPath: clip(14) }}>
          <AnimatePresence mode="wait">
            <motion.img
              key={active}
              src={imgs[active]}
              alt={productName}
              onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
              className={`w-full h-full object-contain transition-transform duration-300 ${zoom ? "scale-150 cursor-zoom-out" : "cursor-zoom-in"}`}
              onClick={() => setZoom(z => !z)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          </AnimatePresence>

          {/* Nav arrows */}
          {imgs.length > 1 && (
            <>
              <button onClick={prev}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center border border-white/10 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity hover:border-white/30"
                style={{ clipPath: clip(5) }}>
                <ChevronLeft className="h-4 w-4 text-white/50" />
              </button>
              <button onClick={next}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center border border-white/10 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity hover:border-white/30"
                style={{ clipPath: clip(5) }}>
                <ChevronRight className="h-4 w-4 text-white/50" />
              </button>
            </>
          )}

          {/* Zoom / expand */}
          <button onClick={() => setLightbox(true)}
            className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center border border-white/10 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity hover:border-white/30"
            style={{ clipPath: clip(4) }}>
            <ZoomIn className="h-3.5 w-3.5 text-white/40" />
          </button>

          {/* Image count badge */}
          {imgs.length > 1 && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
              {imgs.map((_, i) => (
                <button key={i} onClick={() => setActive(i)}
                  className="transition-all"
                  style={{ width: i === active ? 16 : 6, height: 6, clipPath: clip(1), background: i === active ? "#00ff41" : "rgba(255,255,255,0.2)" }} />
              ))}
            </div>
          )}
        </div>

        {/* Thumbnails */}
        {imgs.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {imgs.map((img, i) => (
              <button key={i} onClick={() => setActive(i)}
                className="shrink-0 w-16 h-16 border overflow-hidden transition-all"
                style={{ clipPath: clip(5), borderColor: i === active ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.06)" }}>
                <img src={img} alt={`${productName} ${i + 1}`}
                  onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                  className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/97 backdrop-blur-sm"
            onClick={() => setLightbox(false)}>
            <button className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center border border-white/10 hover:border-white/30 bg-black/50 transition-colors"
              style={{ clipPath: clip(6) }} onClick={() => setLightbox(false)}>
              <X className="h-4 w-4 text-white/40 hover:text-white/70" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              src={imgs[active]} alt={productName}
              onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
              className="max-w-[90vw] max-h-[90vh] object-contain"
              onClick={e => e.stopPropagation()}
            />
            {imgs.length > 1 && (
              <>
                <button onClick={e => { e.stopPropagation(); prev(); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border border-white/15 bg-black/60 hover:border-white/30 transition-colors"
                  style={{ clipPath: clip(6) }}>
                  <ChevronLeft className="h-5 w-5 text-white/40" />
                </button>
                <button onClick={e => { e.stopPropagation(); next(); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border border-white/15 bg-black/60 hover:border-white/30 transition-colors"
                  style={{ clipPath: clip(6) }}>
                  <ChevronRight className="h-5 w-5 text-white/40" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
