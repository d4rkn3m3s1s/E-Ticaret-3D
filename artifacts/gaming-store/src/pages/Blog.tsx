import { useState, useEffect } from "react";
import { Link } from "wouter";
import { BookOpen, Eye, Clock, ChevronRight, Search, Tag, Rss, TrendingUp, Mail, CheckCircle, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (n: number) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

const CAT_MAP: Record<string, { label: string; color: string }> = {
  rehber:        { label: "Rehber",          color: "#00ff41" },
  haber:         { label: "Haber",           color: "#3b82f6" },
  inceleme:      { label: "İnceleme",        color: "#f59e0b" },
  karsilastirma: { label: "Karşılaştırma",   color: "#a78bfa" },
};

const STATIC_GUIDES = [
  { slug: "rtx-4090-inceleme", title: "RTX 4090 Kapsamlı İnceleme: 4K'da Rakipsiz mi?", excerpt: "NVIDIA'nın amiral gemisi RTX 4090'ı 4K oyun ve içerik üretimi açısından kapsamlı olarak değerlendiriyoruz.", category: "inceleme", viewCount: 12847, readingTime: 18, tags: "RTX 4090,NVIDIA,GPU,4K Gaming", featured: true },
  { slug: "gaming-pc-kurma-rehberi-2025", title: "2025 Gaming PC Kurma Rehberi: Başlangıçtan Uzmana", excerpt: "Bu rehberle bütçenize uygun en iyi gaming PC'yi kendiniz kurabilirsiniz.", category: "rehber", viewCount: 8923, readingTime: 25, tags: "PC Kurma,Gaming,Rehber,Başlangıç", featured: false },
  { slug: "ddr5-vs-ddr4-karsilastirma", title: "DDR5 vs DDR4: 2025'te Fark Var mı?", excerpt: "Gaming açısından DDR5'e geçmek mantıklı mı? Gerçek dünya testleriyle inceliyoruz.", category: "karsilastirma", viewCount: 6734, readingTime: 12, tags: "DDR5,DDR4,RAM,Karşılaştırma", featured: false },
  { slug: "ryzen-9-7950x3d-inceleme", title: "AMD Ryzen 9 7950X3D: Oyun + İş Performansı", excerpt: "3D V-Cache teknolojisi ile Ryzen 9 7950X3D, hem oyunda hem de iş yüklerinde nasıl performans gösteriyor?", category: "inceleme", viewCount: 5218, readingTime: 15, tags: "AMD,Ryzen,CPU,3D V-Cache", featured: false },
  { slug: "en-iyi-gaming-mouse-2025", title: "2025'in En İyi Gaming Mouse'ları: 500₺ – 5000₺", excerpt: "Her bütçe için en iyi gaming mouse seçeneklerini derledik.", category: "rehber", viewCount: 4891, readingTime: 10, tags: "Gaming Mouse,Logitech,Razer,Corsair", featured: false },
  { slug: "nvidia-rtx-5000-serisi-haber", title: "NVIDIA RTX 5000 Serisi: Çıkış Tarihi ve Beklenen Özellikler", excerpt: "NVIDIA'nın bir sonraki nesil ekran kartları hakkında bilinen her şey.", category: "haber", viewCount: 9156, readingTime: 7, tags: "NVIDIA,RTX 5000,Blackwell,Haber", featured: false },
];

function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await fetch(`${BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "blog" }),
      });
      setDone(true);
    } catch { setDone(true); }
    finally { setLoading(false); }
  };

  return (
    <div className="border border-primary/20 p-5 bg-primary/3 relative overflow-hidden" style={{ clipPath: clip(10) }}>
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 0%,rgba(0,255,65,0.06),transparent 60%)" }} />
      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <Rss className="h-3.5 w-3.5 text-primary/70" />
          <span className="text-[8px] font-mono font-black text-primary/60 uppercase tracking-widest">/// BÜLTEN</span>
        </div>
        <h3 className="font-mono font-black text-sm text-white/80 mb-1">Yeni Yazılardan Haberdar Ol</h3>
        <p className="text-[10px] text-white/30 mb-4">GPU incelemeleri, kupon kodları ve gaming haberleri.</p>
        {done ? (
          <div className="flex items-center gap-2 text-primary text-xs font-mono">
            <CheckCircle className="h-3.5 w-3.5" /> Kaydedildi!
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-1.5">
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="e-posta adresiniz"
              className="flex-1 px-3 py-1.5 text-[10px] font-mono bg-white/4 border border-white/10 focus:border-primary/40 text-white/70 placeholder:text-white/20 outline-none transition-colors"
              style={{ clipPath: clip(4) }} />
            <button type="submit" disabled={loading}
              className="px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-black transition-all disabled:opacity-50"
              style={{ background: "#00ff41", clipPath: clip(4) }}>
              {loading ? "..." : "Abone"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function BlogSidebar({ posts }: { posts: any[] }) {
  const topPosts = [...posts].sort((a, b) => b.viewCount - a.viewCount).slice(0, 4);
  const allTags = posts.flatMap(p => (p.tags ?? "").split(",").map((t: string) => t.trim())).filter(Boolean);
  const tagCounts: Record<string, number> = {};
  for (const t of allTags) { tagCounts[t] = (tagCounts[t] || 0) + 1; }
  const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 12);

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "Toplam Yazı", value: posts.length, color: "#00ff41" },
          { label: "Toplam Okuma", value: posts.reduce((a, p) => a + (p.viewCount ?? 0), 0).toLocaleString("tr-TR"), color: "#3b82f6" },
        ].map(({ label, value, color }) => (
          <div key={label} className="border border-white/6 p-3 text-center" style={{ clipPath: clip(6) }}>
            <div className="font-black text-lg font-mono" style={{ color }}>{value}</div>
            <div className="text-[8px] text-white/25 font-mono uppercase">{label}</div>
          </div>
        ))}
      </div>

      {/* Newsletter */}
      <NewsletterSignup />

      {/* Popular posts */}
      <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="h-3 w-3 text-primary/60" />
          <div className="text-[8px] text-white/30 font-mono uppercase tracking-widest">Çok Okunanlar</div>
        </div>
        <div className="space-y-2.5">
          {topPosts.map((p, i) => {
            const cfg = CAT_MAP[p.category];
            return (
              <Link key={p.id ?? p.slug} href={`/blog/${p.slug}`}>
                <div className="flex gap-2.5 group cursor-pointer py-1">
                  <div className="text-[10px] font-black font-mono mt-0.5 shrink-0"
                    style={{ color: i === 0 ? "#f59e0b" : i === 1 ? "#94a3b8" : i === 2 ? "#cd7f32" : "rgba(255,255,255,0.2)" }}>
                    #{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-bold text-white/60 group-hover:text-primary transition-colors line-clamp-2">{p.title}</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {cfg && <span className="text-[7px] px-1 py-px" style={{ color: cfg.color, background: `${cfg.color}10` }}>{cfg.label}</span>}
                      <span className="text-[7px] text-white/20 font-mono"><Eye className="h-2 w-2 inline mr-0.5" />{p.viewCount?.toLocaleString("tr-TR")}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Tags */}
      <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
        <div className="flex items-center gap-2 mb-3">
          <Tag className="h-3 w-3 text-white/30" />
          <div className="text-[8px] text-white/30 font-mono uppercase tracking-widest">Popüler Etiketler</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {topTags.map(([tag, count]) => (
            <span key={tag} className="px-2 py-0.5 text-[8px] font-mono border border-white/8 text-white/35 hover:border-primary/30 hover:text-primary/60 transition-all cursor-pointer"
              style={{ clipPath: clip(3) }}>
              {tag} <span className="text-white/20">({count})</span>
            </span>
          ))}
        </div>
      </div>

      {/* Quick links */}
      <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
        <div className="text-[8px] text-white/30 font-mono uppercase tracking-widest mb-3">Hızlı Bağlantılar</div>
        {[
          { label: "PC Yapılandırıcı", href: "/build" },
          { label: "Flash Satışlar", href: "/flash-sales" },
          { label: "Fırsatlar", href: "/deals" },
          { label: "Sipariş Takip", href: "/order-tracking" },
        ].map(({ label, href }) => (
          <Link key={href} href={href}>
            <div className="flex items-center justify-between py-1.5 border-b border-white/4 last:border-0 text-[10px] font-mono text-white/40 hover:text-primary transition-colors cursor-pointer">
              {label} <ChevronRight className="h-3 w-3" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function Blog() {
  const [apiPosts, setApiPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${BASE}/api/blog`).then(r => r.json()).then(setApiPosts).catch(() => setApiPosts([])).finally(() => setLoading(false));
  }, []);

  const posts = apiPosts.length > 0 ? apiPosts : STATIC_GUIDES.map((p, i) => ({ ...p, id: i + 1 }));

  const filtered = posts.filter(p =>
    (filter === "all" || p.category === filter) &&
    (search === "" || p.title.toLowerCase().includes(search.toLowerCase()) || (p.tags ?? "").toLowerCase().includes(search.toLowerCase()))
  );

  const featured = posts.find(p => p.featured);

  const totalViews = posts.reduce((a, p) => a + (p.viewCount ?? 0), 0);
  const catCounts = Object.keys(CAT_MAP).reduce((acc, k) => ({ ...acc, [k]: posts.filter(p => p.category === k).length }), {} as Record<string, number>);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-6 bg-primary" />
          <span className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">/// TEKDEN GAMING</span>
        </div>
        <h1 className="text-3xl font-black font-mono tracking-wider text-white">BLOG & REHBERLER</h1>
        <p className="text-white/40 text-sm mt-1">GPU incelemeleri, PC kurma rehberleri ve oyun haberleri</p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Toplam Yazı", value: posts.length, color: "#00ff41" },
          { label: "Toplam Okunma", value: totalViews.toLocaleString("tr-TR"), color: "#3b82f6" },
          { label: "Kategori", value: Object.keys(CAT_MAP).length, color: "#f59e0b" },
          { label: "Öne Çıkan", value: posts.filter(p => p.featured).length, color: "#a78bfa" },
        ].map(s => (
          <div key={s.label} className="p-3 border border-white/6 flex items-center gap-3" style={{ clipPath: "polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,7px 100%,0 calc(100% - 7px))" }}>
            <div className="font-mono font-black text-xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest leading-tight">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Category distribution pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {Object.entries(CAT_MAP).map(([key, cfg]) => {
          const count = catCounts[key] ?? 0;
          if (count === 0) return null;
          const pct = Math.round((count / posts.length) * 100);
          return (
            <div key={key} className="flex items-center gap-2 px-3 py-1.5 border border-white/8 text-[9px] font-mono" style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
              <div className="w-2 h-2 rounded-full" style={{ background: cfg.color }} />
              <span style={{ color: cfg.color }}>{cfg.label}</span>
              <span className="text-white/25">{count} yazı</span>
              <span className="text-white/15">%{pct}</span>
            </div>
          );
        })}
      </div>

      {/* Featured */}
      {featured && (
        <Link href={`/blog/${featured.slug}`}>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-8 relative overflow-hidden border border-white/10 cursor-pointer group"
            style={{ clipPath: clip(16) }}>
            <div className="relative h-60 overflow-hidden bg-gradient-to-br from-primary/5 to-transparent">
              {featured.imageUrl && <img src={featured.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
              <div className="absolute top-0 inset-x-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(0,255,65,0.5),transparent)" }} />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[8px] px-2 py-0.5 font-black font-mono text-black bg-primary">ÖNE ÇIKAN</span>
                {CAT_MAP[featured.category] && <span className="text-[8px] px-1.5 py-0.5 font-mono" style={{ color: CAT_MAP[featured.category].color, background: `${CAT_MAP[featured.category].color}15`, border: `1px solid ${CAT_MAP[featured.category].color}35` }}>{CAT_MAP[featured.category].label}</span>}
              </div>
              <h2 className="text-xl font-black font-mono text-white group-hover:text-primary transition-colors">{featured.title}</h2>
              <p className="text-white/50 text-sm mt-1 line-clamp-1">{featured.excerpt}</p>
              <div className="flex items-center gap-4 mt-3 text-[9px] text-white/30 font-mono">
                <span><Eye className="h-3 w-3 inline mr-1" />{(featured.viewCount ?? 0).toLocaleString("tr-TR")} görüntülenme</span>
                <span><Clock className="h-3 w-3 inline mr-1" />{featured.readingTime} dk okuma</span>
                <span className="ml-auto text-primary/50 group-hover:text-primary transition-colors">Devamını Oku <ChevronRight className="h-3 w-3 inline" /></span>
              </div>
            </div>
          </motion.div>
        </Link>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2">
          {/* Filter + Search */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button onClick={() => setFilter("all")} className="text-[9px] font-mono px-3 py-1.5 border transition-colors"
                style={{ clipPath: clip(5), borderColor: filter === "all" ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.1)", color: filter === "all" ? "#00ff41" : "rgba(255,255,255,0.3)", background: filter === "all" ? "rgba(0,255,65,0.05)" : "transparent" }}>
                Tümü ({posts.length})
              </button>
              {Object.entries(CAT_MAP).map(([key, cfg]) => {
                const count = posts.filter(p => p.category === key).length;
                return (
                  <button key={key} onClick={() => setFilter(key)} className="text-[9px] font-mono px-3 py-1.5 border transition-colors"
                    style={{ clipPath: clip(5), borderColor: filter === key ? `${cfg.color}50` : "rgba(255,255,255,0.1)", color: filter === key ? cfg.color : "rgba(255,255,255,0.3)", background: filter === key ? `${cfg.color}08` : "transparent" }}>
                    {cfg.label} ({count})
                  </button>
                );
              })}
            </div>
            <div className="ml-auto flex items-center gap-2 border border-white/10 px-3 py-1.5" style={{ clipPath: clip(5) }}>
              <Search className="h-3 w-3 text-white/25" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Ara..."
                className="bg-transparent text-xs text-white/60 placeholder:text-white/20 outline-none w-28 font-mono" />
              {search && <button onClick={() => setSearch("")} className="text-white/25 hover:text-white/60">×</button>}
            </div>
          </div>

          {/* Posts grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="h-52 bg-white/2 animate-pulse border border-white/5" style={{ clipPath: clip(8) }} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="h-10 w-10 text-white/10 mx-auto mb-3" />
              <p className="text-white/25 text-sm font-mono">Yazı bulunamadı</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.filter(p => !p.featured || filter !== "all").map((p, i) => {
                const cfg = CAT_MAP[p.category];
                return (
                  <Link key={p.id ?? p.slug} href={`/blog/${p.slug}`}>
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -3 }}
                      className="group border border-white/8 hover:border-white/20 bg-[#0a0a0a] overflow-hidden transition-all cursor-pointer h-full flex flex-col"
                      style={{ clipPath: clip(8) }}>
                      <div className="h-36 overflow-hidden relative bg-gradient-to-br from-white/3 to-transparent">
                        {p.imageUrl
                          ? <img src={p.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          : (
                            <div className="w-full h-full flex items-center justify-center relative">
                              <div className="absolute inset-0" style={{ background: cfg ? `radial-gradient(ellipse at 50% 50%, ${cfg.color}10, transparent 70%)` : undefined }} />
                              <BookOpen className="h-10 w-10" style={{ color: cfg?.color ?? "rgba(255,255,255,0.08)" }} />
                            </div>
                          )}
                        {cfg && <span className="absolute top-2 left-2 text-[7px] px-1.5 py-0.5 font-black font-mono" style={{ color: cfg.color, background: "rgba(0,0,0,0.85)", border: `1px solid ${cfg.color}50` }}>{cfg.label}</span>}
                        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <h3 className="font-mono font-black text-sm text-white/80 group-hover:text-primary transition-colors line-clamp-2 mb-1.5">{p.title}</h3>
                        <p className="text-[10px] text-white/35 line-clamp-2 flex-1">{p.excerpt}</p>
                        <div className="flex items-center justify-between mt-3 text-[8px] text-white/25 font-mono">
                          <div className="flex items-center gap-2.5">
                            <span><Eye className="h-2.5 w-2.5 inline mr-0.5" />{(p.viewCount ?? 0).toLocaleString("tr-TR")}</span>
                            <span><Clock className="h-2.5 w-2.5 inline mr-0.5" />{p.readingTime} dk</span>
                          </div>
                          <span className="text-primary/40 group-hover:text-primary transition-colors">Oku <ChevronRight className="h-2.5 w-2.5 inline" /></span>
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

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <BlogSidebar posts={posts} />
        </div>
      </div>
    </div>
  );
}
