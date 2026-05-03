import { useState } from "react";
import { motion } from "framer-motion";
import { Smartphone, Download, Star, TrendingUp, ShoppingCart } from "lucide-react";

interface MobileGame {
  id: number;
  title: string;
  genre: string;
  platform: "iOS" | "Android" | "Both";
  rating: number;
  downloads: string;
  price: number;
  isFree: boolean;
  emoji: string;
  color: string;
  trending: boolean;
}

const GAMES: MobileGame[] = [
  { id: 1, title: "Clash of Titans", genre: "Strateji", platform: "Both", rating: 4.8, downloads: "50M+", price: 0, isFree: true, emoji: "⚔️", color: "#ff6b00", trending: true },
  { id: 2, title: "CyberDrift 2077", genre: "Yarış", platform: "Both", rating: 4.6, downloads: "12M+", price: 29.99, isFree: false, emoji: "🏎️", color: "#00d4ff", trending: true },
  { id: 3, title: "Dungeon Master Pro", genre: "RPG", platform: "iOS", rating: 4.9, downloads: "8M+", price: 0, isFree: true, emoji: "🗡️", color: "#a78bfa", trending: false },
  { id: 4, title: "Pixel Arena Battle", genre: "Battle Royale", platform: "Android", rating: 4.3, downloads: "25M+", price: 0, isFree: true, emoji: "🎯", color: "#00ff41", trending: false },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function MobileGameCard() {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Smartphone className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Mobil Oyunlar</span>
      </div>

      <div className="divide-y divide-white/4">
        {GAMES.map((game, i) => (
          <motion.div key={game.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            onClick={() => setSelected(selected === game.id ? null : game.id)}
            className={`p-3.5 cursor-pointer transition-colors ${selected === game.id ? "bg-white/3" : "hover:bg-white/1"}`}>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center border text-xl shrink-0"
                style={{ clipPath: clip(5), borderColor: `${game.color}30`, background: `${game.color}10` }}>
                {game.emoji}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-bold text-white/75 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{game.title}</span>
                  {game.trending && <span className="shrink-0 text-[6px] font-black text-orange-400 border border-orange-500/30 px-1">🔥 HOT</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[7px] font-mono text-white/25 border border-white/8 px-1">{game.genre}</span>
                  <span className="text-[7px] font-mono text-white/20">{game.platform}</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="flex items-center gap-0.5 justify-end mb-0.5">
                  <Star className="h-2.5 w-2.5" style={{ fill: "#f59e0b", color: "#f59e0b" }} />
                  <span className="text-[8px] font-black font-mono" style={{ color: game.color }}>{game.rating}</span>
                </div>
                <div className="text-[7px] font-mono text-white/20 flex items-center gap-0.5">
                  <Download className="h-2 w-2" /> {game.downloads}
                </div>
              </div>
            </div>

            {selected === game.id && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                <div className="text-[9px] font-black" style={{ color: game.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {game.isFree ? "ÜCRETSİZ" : `₺${game.price.toFixed(2)}`}
                </div>
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-[8px] font-black uppercase text-black transition-all"
                  style={{ clipPath: clip(4), background: game.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {game.isFree ? <><Download className="h-2.5 w-2.5" /> İndir</> : <><ShoppingCart className="h-2.5 w-2.5" /> Satın Al</>}
                </button>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
