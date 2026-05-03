import { useState } from "react";
import { Link } from "wouter";
import { useEffect } from "react";
import { BookOpen, Eye, Clock, ChevronRight, Search, Tag } from "lucide-react";
import { motion } from "framer-motion";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const CAT_MAP: Record<string, { label: string; color: string }> = {
  rehber:       { label: "Rehber",          color: "#00ff41" },
  haber:        { label: "Haber",           color: "#3b82f6" },
  inceleme:     { label: "İnceleme",        color: "#f59e0b" },
  karsilastirma:{ label: "Karşılaştırma",   color: "#a78bfa" },
};

export function Blog() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${BASE}/api/blog`).then(r => r.json()).then(setPosts).catch(() => setPosts([])).finally(() => setLoading(false));
  }, []);

  const filtered = posts.filter(p =>
    (filter === "all" || p.category === filter) &&
    (search === "" || p.title.toLowerCase().includes(search.toLowerCase()) || (p.tags ?? "").includes(search.toLowerCase()))
  );

  const featured = posts.find(p => p.featured);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-6 bg-primary" />
          <span className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">/// TEKDEN GAMING</span>
        </div>
        <h1 className="text-3xl font-black font-mono tracking-wider text-white">BLOG & REHBERLER</h1>
        <p className="text-white/40 text-sm mt-1">GPU incelemeleri, PC kurma rehberleri ve oyun haberleri</p>
      </div>

      {/* Featured */}
      {featured && (
        <Link href={`/blog/${featured.slug}`}>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 relative overflow-hidden border border-white/10 cursor-pointer group" style={{ clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))" }}>
            <div className="relative h-52 overflow-hidden">
              {featured.imageUrl && <img src={featured.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[8px] px-2 py-0.5 font-black font-mono text-black bg-primary">ÖNE ÇIKAN</span>
                {CAT_MAP[featured.category] && <span className="text-[8px] px-1.5 py-0.5 font-mono" style={{ color: CAT_MAP[featured.category].color, background: `${CAT_MAP[featured.category].color}15`, border: `1px solid ${CAT_MAP[featured.category].color}35` }}>{CAT_MAP[featured.category].label}</span>}
              </div>
              <h2 className="text-xl font-black font-mono text-white group-hover:text-primary transition-colors">{featured.title}</h2>
              <p className="text-white/50 text-sm mt-1 line-clamp-1">{featured.excerpt}</p>
              <div className="flex items-center gap-4 mt-3 text-[9px] text-white/30 font-mono">
                <span><Eye className="h-3 w-3 inline mr-1" />{featured.viewCount} görüntülenme</span>
                <span><Clock className="h-3 w-3 inline mr-1" />{featured.readingTime} dk</span>
              </div>
            </div>
          </motion.div>
        </Link>
      )}

      {/* Filter + Search */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setFilter("all")} className={`text-[9px] font-mono px-3 py-1.5 border transition-colors ${filter === "all" ? "border-primary/50 text-primary bg-primary/5" : "border-white/10 text-white/30 hover:border-white/25"}`} style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>Tümü</button>
          {Object.entries(CAT_MAP).map(([key, cfg]) => (
            <button key={key} onClick={() => setFilter(key)} className={`text-[9px] font-mono px-3 py-1.5 border transition-colors`}
              style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))", borderColor: filter === key ? `${cfg.color}50` : "rgba(255,255,255,0.1)", color: filter === key ? cfg.color : "rgba(255,255,255,0.3)", background: filter === key ? `${cfg.color}08` : "transparent" }}>
              {cfg.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 border border-white/10 px-3 py-1.5" style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
          <Search className="h-3 w-3 text-white/25" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Ara..." className="bg-transparent text-xs text-white/60 placeholder:text-white/20 outline-none w-36 font-mono" />
        </div>
      </div>

      {/* Posts grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-52 bg-white/2 animate-pulse border border-white/5" style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-white/25 text-sm font-mono">Yazı bulunamadı</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.filter(p => !p.featured || filter !== "all").map((p, i) => {
            const cfg = CAT_MAP[p.category];
            return (
              <Link key={p.id} href={`/blog/${p.slug}`}>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="group border border-white/8 hover:border-white/20 bg-[#0a0a0a] overflow-hidden transition-all cursor-pointer h-full flex flex-col"
                  style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                  <div className="h-36 overflow-hidden relative">
                    {p.imageUrl ? <img src={p.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <div className="w-full h-full bg-white/3 flex items-center justify-center"><BookOpen className="h-8 w-8 text-white/10" /></div>}
                    {cfg && <span className="absolute top-2 left-2 text-[7px] px-1.5 py-0.5 font-black font-mono" style={{ color: cfg.color, background: "rgba(0,0,0,0.8)", border: `1px solid ${cfg.color}50` }}>{cfg.label}</span>}
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-mono font-black text-sm text-white/80 group-hover:text-primary transition-colors line-clamp-2 mb-2">{p.title}</h3>
                    <p className="text-[10px] text-white/35 line-clamp-2 flex-1">{p.excerpt}</p>
                    <div className="flex items-center justify-between mt-3 text-[8px] text-white/25 font-mono">
                      <div className="flex items-center gap-3">
                        <span><Eye className="h-2.5 w-2.5 inline mr-0.5" />{p.viewCount}</span>
                        <span><Clock className="h-2.5 w-2.5 inline mr-0.5" />{p.readingTime} dk</span>
                      </div>
                      <span className="text-primary/40 group-hover:text-primary transition-colors"><ChevronRight className="h-3 w-3 inline" /></span>
                    </div>
                    {p.tags && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {p.tags.split(",").slice(0, 3).map((t: string) => (
                          <span key={t} className="text-[7px] font-mono px-1.5 py-0.5 border border-white/8 text-white/25">{t.trim()}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
