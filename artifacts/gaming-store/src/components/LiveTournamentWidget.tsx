import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Users, Clock, Zap, ChevronRight, Radio } from "lucide-react";
import { Link } from "wouter";

const TOURNAMENTS = [
  { id: 1, name: "TEKDEN Championship S3", game: "Valorant", prize: "₺50,000", players: 128, maxPlayers: 128, endsIn: 3600 * 2, status: "live", category: "FPS" },
  { id: 2, name: "GeForce Cup 2026", game: "CS2", prize: "₺25,000", players: 64, maxPlayers: 64, endsIn: 3600 * 5, status: "live", category: "FPS" },
  { id: 3, name: "Open League #12", game: "League of Legends", prize: "₺15,000", players: 32, maxPlayers: 64, endsIn: 3600 * 24, status: "upcoming", category: "MOBA" },
  { id: 4, name: "Tekden Battle Royale", game: "PUBG", prize: "₺10,000", players: 96, maxPlayers: 100, endsIn: 3600 * 1, status: "live", category: "BR" },
];

const CATEGORY_COLORS: Record<string, string> = {
  FPS: "#00ff41",
  MOBA: "#00d4ff",
  BR: "#ff6b00",
  RTS: "#ff00aa",
};

function Countdown({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const id = setInterval(() => setLeft(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  return (
    <span className="font-mono text-[9px] text-white/50">
      {h > 0 && `${h}s `}{String(m).padStart(2,"0")}:{String(s).padStart(2,"0")}
    </span>
  );
}

export function LiveTournamentWidget() {
  const [active, setActive] = useState(0);
  const t = TOURNAMENTS[active];
  const fillPct = Math.round((t.players / t.maxPlayers) * 100);
  const color = CATEGORY_COLORS[t.category] ?? "#00ff41";

  useEffect(() => {
    const id = setInterval(() => setActive(p => (p + 1) % TOURNAMENTS.length), 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Trophy className="h-3.5 w-3.5" style={{ color }} />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            Aktif Turnuvalar
          </span>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[8px] font-mono text-red-400">CANLI</span>
          </div>
        </div>
        <Link href="/leaderboard">
          <button className="flex items-center gap-0.5 text-[8px] font-mono text-white/30 hover:text-primary transition-colors">
            Tümü <ChevronRight className="h-2.5 w-2.5" />
          </button>
        </Link>
      </div>

      {/* Tab dots */}
      <div className="flex gap-1 px-4 pt-2.5">
        {TOURNAMENTS.map((_, i) => (
          <button key={i} onClick={() => setActive(i)}
            className="h-0.5 flex-1 transition-all duration-300"
            style={{ background: i === active ? color : "rgba(255,255,255,0.08)" }} />
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div key={active}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="p-4 space-y-3">

          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[8px] font-mono px-1.5 py-0.5 font-black uppercase"
                  style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
                  {t.category}
                </span>
                {t.status === "live" && (
                  <div className="flex items-center gap-1">
                    <Radio className="h-2.5 w-2.5 text-red-400" />
                    <span className="text-[7px] font-mono text-red-400 uppercase">Live</span>
                  </div>
                )}
              </div>
              <div className="text-sm font-black text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{t.name}</div>
              <div className="text-[9px] font-mono text-white/35 mt-0.5">{t.game}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[8px] font-mono text-white/30 uppercase">Ödül Havuzu</div>
              <div className="text-base font-black" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{t.prize}</div>
            </div>
          </div>

          {/* Players bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Users className="h-2.5 w-2.5 text-white/30" />
                <span className="text-[8px] font-mono text-white/30">{t.players} / {t.maxPlayers} oyuncu</span>
              </div>
              <span className="text-[8px] font-mono" style={{ color }}>{fillPct}% dolu</span>
            </div>
            <div className="h-1 bg-white/5 overflow-hidden" style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
              <motion.div className="h-full" style={{ width: `${fillPct}%`, background: color }}
                initial={{ width: 0 }} animate={{ width: `${fillPct}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Clock className="h-2.5 w-2.5 text-white/25" />
              <Countdown seconds={t.endsIn} />
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-black transition-all"
              style={{
                background: color,
                clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                boxShadow: `0 0 12px ${color}40`,
                fontFamily: "'Barlow Condensed',sans-serif",
              }}>
              <Zap className="h-2.5 w-2.5" /> Katıl
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Mini list */}
      <div className="border-t border-white/5 px-4 py-2 grid grid-cols-4 gap-0">
        {TOURNAMENTS.map((tt, i) => (
          <button key={i} onClick={() => setActive(i)}
            className={`py-1.5 text-center transition-colors ${i === active ? "opacity-100" : "opacity-30 hover:opacity-60"}`}>
            <div className="text-[7px] font-mono text-white/60 line-clamp-1">{tt.game}</div>
            <div className="text-[8px] font-black" style={{ color: CATEGORY_COLORS[tt.category] ?? "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>{tt.prize}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
