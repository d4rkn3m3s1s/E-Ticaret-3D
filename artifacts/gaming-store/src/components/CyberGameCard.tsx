import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Star, Users, Download, ChevronRight, Gamepad2, Clock } from "lucide-react";

interface CyberGame {
  id: string;
  title: string;
  genre: string;
  rating: number;
  players: string;
  size: string;
  emoji: string;
  color: string;
  tags: string[];
  playtime?: string;
}

const GAMES: CyberGame[] = [
  { id: "g1", title: "Cyberpunk 2077", genre: "RPG / Açık Dünya", rating: 4.8, players: "2.4M", size: "70 GB", emoji: "🌆", color: "#facc15", tags: ["Hikaye", "Açık Dünya", "Aksiyon"], playtime: "42s" },
  { id: "g2", title: "Elden Ring", genre: "Souls-like / RPG", rating: 4.9, players: "1.8M", size: "44 GB", emoji: "🗡️", color: "#fbbf24", tags: ["Zor", "RPG", "Atmosfer"], playtime: "87s" },
  { id: "g3", title: "Baldur's Gate 3", genre: "Rol Yapma / Strateji", rating: 4.9, players: "1.2M", size: "150 GB", emoji: "🧙", color: "#a78bfa", tags: ["Co-op", "CRPG", "Hikaye"], playtime: "120s+" },
  { id: "g4", title: "Valorant", genre: "Taktik FPS", rating: 4.6, players: "8.4M", size: "22 GB", emoji: "🎯", color: "#ef4444", tags: ["FPS", "Rekabetçi", "Taktik"], playtime: "520s" },
  { id: "g5", title: "The Witcher 3", genre: "RPG / Açık Dünya", rating: 4.9, players: "1.5M", size: "50 GB", emoji: "⚔️", color: "#00d4ff", tags: ["Açık Dünya", "Hikaye", "RPG"], playtime: "156s" },
  { id: "g6", title: "Counter-Strike 2", genre: "Taktik FPS", rating: 4.4, players: "12.1M", size: "28 GB", emoji: "💣", color: "#f97316", tags: ["FPS", "Rekabetçi", "Klasik"], playtime: "1200s+" },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberGameCard({ game }: { game: CyberGame }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -2 }}
      className="relative border overflow-hidden cursor-pointer group"
      style={{ clipPath: clip(12), borderColor: hovered ? `${game.color}40` : "rgba(255,255,255,0.06)", background: hovered ? `${game.color}06` : "#070707" }}>

      {/* Glow on hover */}
      <AnimatePresence>
        {hovered && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at top left, ${game.color}10 0%, transparent 60%)` }} />
        )}
      </AnimatePresence>

      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-12 h-12 flex items-center justify-center border text-2xl shrink-0"
            style={{ clipPath: clip(8), borderColor: `${game.color}30`, background: `${game.color}10` }}>
            {game.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-black text-sm text-white/80 leading-tight truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{game.title}</div>
            <div className="text-[7px] font-mono text-white/25 mt-0.5">{game.genre}</div>
            <div className="flex items-center gap-1 mt-1">
              {[1,2,3,4,5].map(s => (
                <Star key={s} className="h-2 w-2" style={{ color: "#fbbf24", fill: s <= Math.round(game.rating) ? "#fbbf24" : "transparent" }} />
              ))}
              <span className="text-[7px] font-mono text-white/20 ml-1">{game.rating}</span>
            </div>
          </div>
          <div className="shrink-0">
            <div className="w-7 h-7 flex items-center justify-center border transition-all"
              style={{ clipPath: clip(4), borderColor: hovered ? game.color : "rgba(255,255,255,0.08)", background: hovered ? `${game.color}20` : "transparent" }}>
              <Play className="h-3 w-3" style={{ color: hovered ? game.color : "rgba(255,255,255,0.2)" }} />
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {game.tags.map(t => (
            <span key={t} className="text-[6px] font-mono border border-white/6 bg-white/2 px-1.5 py-px"
              style={{ clipPath: clip(3) }}>{t}</span>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-1">
          {[
            { icon: Star, label: "Puan", value: String(game.rating) },
            { icon: Users, label: "Oyuncu", value: game.players },
            { icon: Download, label: "Boyut", value: game.size },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="border border-white/4 bg-white/1 p-1.5 text-center" style={{ clipPath: clip(4) }}>
              <Icon className="h-2.5 w-2.5 mx-auto mb-0.5 text-white/20" />
              <div className="text-[7px] font-black font-mono" style={{ color: game.color, fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
              <div className="text-[5px] font-mono text-white/15">{label}</div>
            </div>
          ))}
        </div>

        {game.playtime && (
          <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-white/4">
            <Clock className="h-2.5 w-2.5 text-white/15" />
            <span className="text-[7px] font-mono text-white/20">Ort. oynanma:</span>
            <span className="text-[7px] font-black font-mono" style={{ color: game.color, fontFamily: "'Barlow Condensed',sans-serif" }}>{game.playtime} saat</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

interface CyberGameShowcaseProps {
  title?: string;
  count?: number;
}

export function CyberGameShowcase({ title = "Popüler Oyunlar", count = 6 }: CyberGameShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<string>("Tümü");
  const filters = ["Tümü", "FPS", "RPG", "Strateji"];
  const filtered = activeFilter === "Tümü" ? GAMES.slice(0, count) : GAMES.filter(g => g.tags.includes(activeFilter)).slice(0, count);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-4 w-4 text-primary" />
          <span className="text-sm font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{title}</span>
        </div>
        <div className="flex gap-1">
          {filters.map(f => (
            <button key={f} onClick={() => setActiveFilter(f)}
              className="px-2 py-1 text-[7px] font-black uppercase transition-all"
              style={{
                clipPath: clip(4),
                background: activeFilter === f ? "#00ff4115" : "transparent",
                border: `1px solid ${activeFilter === f ? "#00ff4130" : "rgba(255,255,255,0.06)"}`,
                color: activeFilter === f ? "#00ff41" : "rgba(255,255,255,0.2)",
                fontFamily: "'Barlow Condensed',sans-serif",
              }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        <AnimatePresence>
          {filtered.map((game, i) => (
            <motion.div key={game.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.05 }}>
              <CyberGameCard game={game} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="mt-4 text-center">
        <button className="flex items-center gap-1.5 mx-auto text-[8px] font-mono text-white/20 hover:text-primary transition-colors">
          Tüm oyunları gör <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
