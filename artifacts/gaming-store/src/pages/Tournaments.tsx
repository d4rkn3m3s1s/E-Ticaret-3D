import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Users, Clock, Zap, ChevronRight, Radio, Filter, Calendar, DollarSign, Target } from "lucide-react";
import { LiveTournamentWidget } from "@/components/LiveTournamentWidget";
import { SpeedrunLeaderboard } from "@/components/SpeedrunLeaderboard";
import { UserLevelBadge } from "@/components/UserLevelBadge";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const ALL_TOURNAMENTS = [
  { id: 1, name: "TEKDEN Championship S3", game: "Valorant", prize: 50000, players: 128, maxPlayers: 128, status: "live" as const, category: "FPS", date: "3 May 2026", platform: "PC", sponsor: "NVIDIA" },
  { id: 2, name: "GeForce Cup 2026", game: "CS2", prize: 25000, players: 64, maxPlayers: 64, status: "live" as const, category: "FPS", date: "3 May 2026", platform: "PC", sponsor: "ASUS ROG" },
  { id: 3, name: "Open League #12", game: "League of Legends", prize: 15000, players: 32, maxPlayers: 64, status: "upcoming" as const, category: "MOBA", date: "10 May 2026", platform: "PC", sponsor: "Corsair" },
  { id: 4, name: "Tekden Battle Royale", game: "PUBG", prize: 10000, players: 96, maxPlayers: 100, status: "live" as const, category: "BR", date: "3 May 2026", platform: "PC & Console", sponsor: "MSI" },
  { id: 5, name: "Console Kings Cup", game: "FIFA 26", prize: 8000, players: 48, maxPlayers: 64, status: "upcoming" as const, category: "Sports", date: "15 May 2026", platform: "PS5 / Xbox", sponsor: "Razer" },
  { id: 6, name: "Strategy Masters", game: "StarCraft 2", prize: 5000, players: 16, maxPlayers: 32, status: "upcoming" as const, category: "RTS", date: "20 May 2026", platform: "PC", sponsor: "AMD" },
];

const CAT_COLORS: Record<string, string> = {
  FPS: "#00ff41", MOBA: "#00d4ff", BR: "#ff6b00", Sports: "#ff00aa", RTS: "#f59e0b",
};

const STATUS_CONFIG = {
  live: { label: "CANLI", color: "#ef4444", bg: "#ef444415" },
  upcoming: { label: "YAKINDA", color: "#f59e0b", bg: "#f59e0b15" },
};

export function Tournaments() {
  const [filter, setFilter] = useState<string>("Tümü");
  const [statusFilter, setStatusFilter] = useState<string>("Tümü");

  const categories = ["Tümü", ...Array.from(new Set(ALL_TOURNAMENTS.map(t => t.category)))];
  const statusOptions = ["Tümü", "live", "upcoming"];

  const filtered = ALL_TOURNAMENTS.filter(t =>
    (filter === "Tümü" || t.category === filter) &&
    (statusFilter === "Tümü" || t.status === statusFilter)
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <div className="relative border-b border-white/5 bg-[#060606] overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 40px,rgba(0,255,65,0.03) 40px,rgba(0,255,65,0.03) 41px),repeating-linear-gradient(90deg,transparent,transparent 40px,rgba(0,255,65,0.03) 40px,rgba(0,255,65,0.03) 41px)" }} />
        <motion.div className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none"
          style={{ background: "#00ff4108" }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 6, repeat: Infinity }} />

        <div className="container mx-auto px-4 py-16 relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="h-4 w-4 text-primary" />
              <span className="text-[9px] font-mono text-primary/60 uppercase tracking-widest">// TEKDEN TURNUVALAR</span>
            </div>
            <h1 className="text-5xl font-black uppercase tracking-tight text-white mb-3"
              style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
              E-SPORTS
              <span className="text-primary"> ARENA</span>
            </h1>
            <p className="text-sm font-mono text-white/40 max-w-lg">
              Türkiye'nin en büyük gaming topluluğunda rekabet et, kazan, zirveye çık. Toplam ödül havuzu: <span className="text-primary font-black">₺113,000+</span>
            </p>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 mt-8">
              {[
                { icon: Trophy, label: "Aktif Turnuva", value: "4" },
                { icon: Users, label: "Toplam Oyuncu", value: "384" },
                { icon: DollarSign, label: "Ödül Havuzu", value: "₺113K" },
                { icon: Target, label: "Tamamlanan", value: "47" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="p-1.5 border border-primary/20 bg-primary/8">
                    <Icon className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-white" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
                    <div className="text-[7px] font-mono text-white/25 uppercase">{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 space-y-10">
        {/* Featured live widget */}
        <div className="max-w-2xl">
          <LiveTournamentWidget />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Filter className="h-3 w-3 text-white/30" />
            <span className="text-[8px] font-mono text-white/30 uppercase">Kategori:</span>
          </div>
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)}
              className="px-2.5 py-1 text-[8px] font-mono transition-all border"
              style={{
                background: filter === cat ? `${CAT_COLORS[cat] ?? "#00ff41"}20` : "transparent",
                color: filter === cat ? CAT_COLORS[cat] ?? "#00ff41" : "rgba(255,255,255,0.3)",
                borderColor: filter === cat ? `${CAT_COLORS[cat] ?? "#00ff41"}40` : "rgba(255,255,255,0.08)",
                clipPath: clip(4),
              }}>
              {cat}
            </button>
          ))}
          <div className="w-px h-4 bg-white/10" />
          {statusOptions.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className="px-2.5 py-1 text-[8px] font-mono transition-all border"
              style={{
                background: statusFilter === s ? "rgba(255,255,255,0.05)" : "transparent",
                color: statusFilter === s ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.25)",
                borderColor: statusFilter === s ? "rgba(255,255,255,0.20)" : "rgba(255,255,255,0.06)",
                clipPath: clip(4),
              }}>
              {s === "live" ? "Canlı" : s === "upcoming" ? "Yakında" : s}
            </button>
          ))}
        </div>

        {/* Tournament grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((t, i) => {
              const catColor = CAT_COLORS[t.category] ?? "#00ff41";
              const sCfg = STATUS_CONFIG[t.status];
              const fillPct = Math.round((t.players / t.maxPlayers) * 100);
              return (
                <motion.div key={t.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ delay: i * 0.04 }}
                  className="border border-white/8 bg-[#060606] overflow-hidden group hover:border-white/15 transition-all cursor-pointer"
                  style={{ clipPath: clip(10) }}>

                  {/* Top bar */}
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5"
                    style={{ background: `${catColor}08` }}>
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black font-mono px-1.5 py-0.5 border uppercase"
                        style={{ color: catColor, borderColor: `${catColor}40`, background: `${catColor}15` }}>
                        {t.category}
                      </span>
                      <span className="text-[8px] font-mono px-1.5 py-0.5"
                        style={{ color: sCfg.color, background: sCfg.bg }}>
                        {t.status === "live" && <span className="inline-block w-1.5 h-1.5 rounded-full mr-1 animate-pulse" style={{ background: sCfg.color }} />}
                        {sCfg.label}
                      </span>
                    </div>
                    <span className="text-[7px] font-mono text-white/25">{t.sponsor}</span>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <div className="text-base font-black text-white group-hover:text-primary transition-colors" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{t.name}</div>
                      <div className="text-[9px] font-mono text-white/35 mt-0.5">{t.game} · {t.platform}</div>
                    </div>

                    {/* Prize */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[7px] font-mono text-white/25 uppercase">Ödül</div>
                        <div className="text-xl font-black" style={{ color: catColor, fontFamily: "'Barlow Condensed',sans-serif" }}>
                          ₺{t.prize.toLocaleString("tr-TR")}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[7px] font-mono text-white/25 uppercase">Tarih</div>
                        <div className="flex items-center gap-1 text-[9px] font-mono text-white/50">
                          <Calendar className="h-2.5 w-2.5" /> {t.date}
                        </div>
                      </div>
                    </div>

                    {/* Players */}
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <div className="flex items-center gap-1 text-[8px] font-mono text-white/30">
                          <Users className="h-2.5 w-2.5" /> {t.players}/{t.maxPlayers}
                        </div>
                        <span className="text-[8px] font-mono" style={{ color: catColor }}>{fillPct}%</span>
                      </div>
                      <div className="h-1 bg-white/5" style={{ clipPath: clip(3) }}>
                        <div className="h-full transition-all" style={{ width: `${fillPct}%`, background: catColor }} />
                      </div>
                    </div>

                    <button className="w-full py-2 text-[9px] font-black uppercase tracking-wide transition-all flex items-center justify-center gap-1.5"
                      style={{
                        background: t.status === "live" ? catColor : "transparent",
                        color: t.status === "live" ? "#000" : catColor,
                        border: `1px solid ${catColor}40`,
                        clipPath: clip(6),
                        fontFamily: "'Barlow Condensed',sans-serif",
                        boxShadow: t.status === "live" ? `0 0 16px ${catColor}40` : "none",
                      }}>
                      {t.status === "live" ? <><Zap className="h-3 w-3" /> Hemen Katıl</> : <><Clock className="h-3 w-3" /> Ön Kayıt</>}
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Speedrun leaderboard */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// SPEEDRUN LİDERLİK TABLOSU</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <SpeedrunLeaderboard />
        </div>

        {/* Sample player profile */}
        <div className="max-w-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// OYUNCU PROFİLİ</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <UserLevelBadge level={42} xp={8750} nextLevelXp={10000} username="CyberRunner_TR" />
        </div>
      </div>
    </div>
  );
}
