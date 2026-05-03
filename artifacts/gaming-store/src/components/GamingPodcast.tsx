import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, SkipForward, SkipBack, Volume2, Radio } from "lucide-react";

interface Episode {
  id: number;
  title: string;
  guest?: string;
  duration: string;
  date: string;
  tags: string[];
  color: string;
}

const EPISODES: Episode[] = [
  { id: 1, title: "2026 Oyun Trendleri: Yapay Zeka ve VR", guest: "Ahmet Yılmaz", duration: "45:20", date: "2 May", tags: ["AI", "VR"], color: "#00ff41" },
  { id: 2, title: "RTX 5090 Detaylı İnceleme", guest: "Elif Kaya", duration: "38:15", date: "28 Nis", tags: ["GPU", "Donanım"], color: "#00d4ff" },
  { id: 3, title: "E-Spor Kariyer Rehberi", guest: "Can Demir", duration: "52:40", date: "21 Nis", tags: ["E-Spor", "Kariyer"], color: "#a78bfa" },
  { id: 4, title: "PC Kurulum İpuçları 2026", duration: "29:55", date: "14 Nis", tags: ["PC", "Setup"], color: "#ff6b00" },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function GamingPodcast() {
  const [playing, setPlaying] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [vol, setVol] = useState(80);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const play = (id: number) => {
    if (playing === id) {
      setPlaying(null);
      if (intervalRef.current) clearInterval(intervalRef.current);
    } else {
      setPlaying(id);
      setProgress(0);
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setProgress(p => { if (p >= 100) { clearInterval(intervalRef.current!); setPlaying(null); return 0; } return p + 0.2; });
      }, 100);
    }
  };

  const currentEp = EPISODES.find(e => e.id === playing);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Radio className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          TEKDEN Podcast
        </span>
        {playing && (
          <motion.div className="ml-auto flex gap-0.5" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>
            {[4, 7, 5, 8, 3, 6].map((h, i) => (
              <div key={i} className="w-0.5 bg-primary" style={{ height: h * 2 }} />
            ))}
          </motion.div>
        )}
      </div>

      {/* Now playing */}
      {currentEp && (
        <div className="px-4 py-2.5 border-b border-white/5 bg-primary/5">
          <div className="text-[7px] font-mono text-primary/60 uppercase mb-0.5">Şu An Çalıyor</div>
          <div className="text-[9px] font-bold text-white/70 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{currentEp.title}</div>
          <div className="h-0.5 bg-white/5 mt-2 overflow-hidden">
            <motion.div className="h-full bg-primary" animate={{ width: `${progress}%` }} transition={{ duration: 0.1 }} />
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <button onClick={() => {}} className="p-1 text-white/20 hover:text-white/60 transition-colors"><SkipBack className="h-3 w-3" /></button>
            <button onClick={() => play(currentEp.id)}
              className="w-7 h-7 flex items-center justify-center border border-primary/30 bg-primary/10"
              style={{ clipPath: clip(4) }}>
              {playing === currentEp.id ? <Pause className="h-3 w-3 text-primary" /> : <Play className="h-3 w-3 text-primary" />}
            </button>
            <button onClick={() => {}} className="p-1 text-white/20 hover:text-white/60 transition-colors"><SkipForward className="h-3 w-3" /></button>
            <div className="flex items-center gap-1.5 ml-2">
              <Volume2 className="h-2.5 w-2.5 text-white/20" />
              <input type="range" min={0} max={100} value={vol} onChange={e => setVol(Number(e.target.value))}
                className="w-12 h-0.5 accent-primary cursor-pointer" />
            </div>
          </div>
        </div>
      )}

      {/* Episode list */}
      <div className="divide-y divide-white/4">
        {EPISODES.map((ep, i) => (
          <motion.div key={ep.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${playing === ep.id ? "bg-primary/5" : "hover:bg-white/2"}`}
            onClick={() => play(ep.id)}>

            <button className="w-8 h-8 flex items-center justify-center border shrink-0 transition-all"
              style={{
                clipPath: clip(4),
                borderColor: playing === ep.id ? `${ep.color}50` : "rgba(255,255,255,0.08)",
                background: playing === ep.id ? `${ep.color}15` : "transparent",
              }}>
              {playing === ep.id ? <Pause className="h-3 w-3" style={{ color: ep.color }} /> : <Play className="h-3 w-3 text-white/30" />}
            </button>

            <div className="flex-1 min-w-0">
              <div className="text-[9px] font-bold text-white/65 line-clamp-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{ep.title}</div>
              <div className="flex items-center gap-2 mt-0.5">
                {ep.guest && <span className="text-[7px] font-mono text-white/25">{ep.guest}</span>}
                <div className="flex gap-1">
                  {ep.tags.map(tag => (
                    <span key={tag} className="text-[5px] font-mono px-1 py-0.5 border border-white/8 text-white/20 uppercase">{tag}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[7px] font-mono text-white/25">{ep.duration}</div>
              <div className="text-[6px] font-mono text-white/15">{ep.date}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
