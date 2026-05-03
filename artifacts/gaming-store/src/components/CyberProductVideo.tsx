import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Maximize2, X } from "lucide-react";

interface Video {
  id: number;
  title: string;
  thumbnail: string;
  duration: string;
  views: string;
  channel: string;
  youtubeId: string;
}

const VIDEOS: Video[] = [
  { id: 1, title: "RTX 4090 İnceleme — 4K Ultra Testler", thumbnail: "🎮", duration: "18:24", views: "2.4M", channel: "TechReview TR", youtubeId: "dQw4w9WgXcQ" },
  { id: 2, title: "Razer DeathAdder V3 HyperSpeed — Oyuncu İnceleme", thumbnail: "🖱️", duration: "12:05", views: "890K", channel: "GamingGear TR", youtubeId: "dQw4w9WgXcQ" },
  { id: 3, title: "Gaming Setup Rehberi 2026 — Başlangıç Kiti", thumbnail: "💻", duration: "24:38", views: "1.1M", channel: "Tekden Resmi", youtubeId: "dQw4w9WgXcQ" },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberProductVideo() {
  const [selected, setSelected] = useState<Video | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Play className="h-3.5 w-3.5 text-primary fill-current" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Ürün Videoları</span>
        <span className="ml-auto text-[7px] font-mono text-white/15">{VIDEOS.length} video</span>
      </div>

      <div className="divide-y divide-white/4">
        {VIDEOS.map((video, i) => (
          <motion.div key={video.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            onMouseEnter={() => setHovered(video.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => setSelected(video)}
            className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/2 transition-colors group">

            {/* Thumbnail */}
            <div className="w-16 h-10 flex items-center justify-center border border-white/8 bg-white/3 shrink-0 relative overflow-hidden"
              style={{ clipPath: clip(4) }}>
              <span className="text-2xl">{video.thumbnail}</span>
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Play className="h-4 w-4 text-primary fill-current" />
              </div>
              <div className="absolute bottom-0.5 right-0.5 text-[5px] font-mono bg-black/70 px-1 text-white/70">{video.duration}</div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-[9px] font-bold text-white/65 line-clamp-1 group-hover:text-white/85 transition-colors"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{video.title}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[7px] font-mono text-white/20">{video.channel}</span>
                <span className="text-[7px] font-mono text-white/15">· {video.views} görüntüleme</span>
              </div>
            </div>

            <Play className="h-3.5 w-3.5 text-white/15 group-hover:text-primary transition-colors shrink-0" />
          </motion.div>
        ))}
      </div>

      {/* Video modal */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
              onClick={() => setSelected(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl"
              style={{ clipPath: clip(12) }}>

              <div className="border border-primary/20 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
                <div className="h-0.5 bg-primary/40" />
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
                  <span className="text-[9px] font-black text-white/60 uppercase tracking-widest truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{selected.title}</span>
                  <button onClick={() => setSelected(null)} className="p-1 text-white/20 hover:text-white/60 transition-colors ml-2 shrink-0">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {/* Simulated video player */}
                <div className="aspect-video bg-black flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <div className="text-6xl">{selected.thumbnail}</div>
                    <div className="text-[9px] font-mono text-white/30">YouTube gömülü video</div>
                    <div className="text-[8px] font-mono text-white/20">ID: {selected.youtubeId}</div>
                  </div>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between border-t border-white/5">
                  <div className="flex items-center gap-3">
                    <button className="p-1.5 border border-white/8 hover:border-white/20 transition-all" style={{ clipPath: clip(3) }}>
                      <Play className="h-3.5 w-3.5 text-primary fill-current" />
                    </button>
                    <span className="text-[8px] font-mono text-white/25">{selected.channel} · {selected.views} görüntüleme</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-3 w-3 text-white/20" />
                    <Maximize2 className="h-3 w-3 text-white/20" />
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
