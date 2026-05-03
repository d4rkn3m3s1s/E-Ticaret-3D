import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, Eye, Tag, ChevronRight, Rss, TrendingUp, Zap, Star } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const ARTICLES = [
  {
    id: 1, slug: "rtx-5090-turkiye",
    title: "RTX 5090 Türkiye Fiyatı Açıklandı: 89.999₺",
    excerpt: "NVIDIA'nın en güçlü tüketici kartı RTX 5090, resmi Türkiye fiyatıyla Tekden Gaming'de satışa çıktı. 24GB GDDR7X bellek ve 1.8x performans artışı...",
    category: "Donanım", date: "3 Mayıs 2026", readTime: "4 dk", views: 12840, featured: true,
    tags: ["NVIDIA", "GPU", "RTX 5090"], color: "#00aaff",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&q=80",
  },
  {
    id: 2, slug: "ryzen-9000x3d-haber",
    title: "AMD Ryzen 9000X3D Performans Testleri Sızdı",
    excerpt: "3D V-Cache'in ikinci nesliyle gelen Ryzen 9000X3D serisi, oyun testlerinde i9-14900K'yı %40 geride bırakıyor. Detaylı benchmark analizi...",
    category: "İşlemci", date: "2 Mayıs 2026", readTime: "6 dk", views: 8920, featured: true,
    tags: ["AMD", "CPU", "Ryzen"], color: "#ef4444",
    image: "https://images.unsplash.com/photo-1555617778-02516510b4db?w=800&q=80",
  },
  {
    id: 3, slug: "ddr5-fiyat-dususu",
    title: "DDR5 RAM Fiyatları Rekor Düşüşte: Şimdi Alım Zamanı",
    excerpt: "2025 yılında DDR5 bellek fiyatları %35 geriledi. DDR4'ün yerini artık DDR5 alıyor. Hangi kiti almanız gerekiyor? Kapsamlı alıcı rehberi...",
    category: "RAM", date: "1 Mayıs 2026", readTime: "5 dk", views: 6440, featured: false,
    tags: ["RAM", "DDR5", "Rehber"], color: "#a78bfa",
    image: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=800&q=80",
  },
  {
    id: 4, slug: "pcie-5-nvme-test",
    title: "PCIe 5.0 NVMe SSD Testi: 14.000 MB/s Gerçek mi?",
    excerpt: "Yeni nesil PCIe 5.0 SSD'leri test ettik. Gerçek hayat senaryolarında ne kadar hız farkı var? Oyun yükleme sürelerinde değişim...",
    category: "Depolama", date: "30 Nisan 2026", readTime: "8 dk", views: 5210, featured: false,
    tags: ["SSD", "PCIe 5.0", "Test"], color: "#10b981",
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80",
  },
  {
    id: 5, slug: "gaming-setup-2025",
    title: "2025'in En İyi Gaming Setup'ı Nasıl Kurulur?",
    excerpt: "15.000₺'den 150.000₺'ye kadar her bütçe için en iyi gaming kurulumu rehberi. Monitor, kasa, aydınlatma ve ergonomi ipuçları...",
    category: "Rehber", date: "29 Nisan 2026", readTime: "12 dk", views: 9870, featured: false,
    tags: ["Setup", "Rehber", "Gaming"], color: "#f59e0b",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80",
  },
  {
    id: 6, slug: "oled-monitor-karsilastirma",
    title: "QD-OLED vs WOLED: 2025 Monitör Savaşı",
    excerpt: "Samsung QD-OLED ve LG WOLED teknolojisini derinlemesine inceliyoruz. Renk doğruluğu, kontrast, yanma riski ve oyun performansı...",
    category: "Monitör", date: "28 Nisan 2026", readTime: "7 dk", views: 7330, featured: false,
    tags: ["Monitör", "OLED", "Karşılaştırma"], color: "#00ff41",
    image: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=800&q=80",
  },
];

const CATS = ["Tümü", "Donanım", "İşlemci", "RAM", "Depolama", "Monitör", "Rehber"];

export function GamingNews() {
  const [activeCat, setActiveCat] = useState("Tümü");
  const filtered = ARTICLES.filter(a => activeCat === "Tümü" || a.category === activeCat);
  const featured = filtered.filter(a => a.featured);
  const rest = filtered.filter(a => !a.featured);

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-1.5">/// GAMING DÜNYASI</div>
            <h1 className="font-mono font-black text-3xl md:text-4xl tracking-wider text-white flex items-center gap-3">
              <Rss className="h-8 w-8 text-primary" />
              TEK<span style={{ color: "#00ff41", textShadow: "0 0 20px rgba(0,255,65,0.4)" }}>HABER</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-[10px] font-mono text-white/30">Günlük güncellenen gaming haberleri</span>
          </div>
        </div>
      </motion.div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATS.map(cat => (
          <button key={cat} onClick={() => setActiveCat(cat)}
            className="px-4 py-1.5 text-[9px] font-mono font-black uppercase tracking-widest transition-all"
            style={{
              clipPath: clip(5),
              background: activeCat === cat ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${activeCat === cat ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`,
              color: activeCat === cat ? "#00ff41" : "rgba(255,255,255,0.3)",
            }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Featured articles */}
      {featured.length > 0 && (
        <div className={`grid gap-5 mb-8 ${featured.length >= 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
          {featured.map((article, i) => (
            <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Link href={`/blog/${article.slug}`}>
                <div className="group border bg-[#0d0d0d] overflow-hidden cursor-pointer hover:border-white/20 transition-all h-full"
                  style={{ clipPath: clip(12), borderColor: `${article.color}25` }}>
                  <div className="relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
                    <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                    <div className="absolute top-3 left-3 px-2 py-1 text-[8px] font-mono font-black uppercase tracking-wider border"
                      style={{ clipPath: clip(4), background: `${article.color}20`, borderColor: `${article.color}50`, color: article.color }}>
                      {article.category}
                    </div>
                    <div className="absolute top-3 right-3 px-2 py-1 text-[7px] font-mono bg-primary/20 border border-primary/30 text-primary"
                      style={{ clipPath: clip(4) }}>
                      ⭐ ÖDEV
                    </div>
                  </div>
                  <div className="p-5">
                    <h2 className="font-black text-lg text-white/90 group-hover:text-white transition-colors mb-2 leading-tight"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {article.title}
                    </h2>
                    <p className="text-[11px] text-white/40 leading-relaxed mb-4 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center gap-4 text-[9px] font-mono text-white/25">
                      <div className="flex items-center gap-1"><Calendar className="h-2.5 w-2.5" />{article.date}</div>
                      <div className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" />{article.readTime}</div>
                      <div className="flex items-center gap-1"><Eye className="h-2.5 w-2.5" />{article.views.toLocaleString("tr-TR")}</div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Rest */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rest.map((article, i) => (
          <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link href={`/blog/${article.slug}`}>
              <div className="group border border-white/8 bg-[#0d0d0d] overflow-hidden cursor-pointer hover:border-white/15 transition-all h-full"
                style={{ clipPath: clip(10) }}>
                <div className="relative overflow-hidden" style={{ aspectRatio: "16/10" }}>
                  <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute top-2 left-2 px-1.5 py-0.5 text-[7px] font-mono font-black uppercase border"
                    style={{ clipPath: clip(3), background: `${article.color}15`, borderColor: `${article.color}40`, color: article.color }}>
                    {article.category}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-black text-sm text-white/85 group-hover:text-white transition-colors mb-2 leading-tight"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {article.title}
                  </h3>
                  <p className="text-[10px] text-white/30 line-clamp-2 mb-3 leading-relaxed">{article.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-3 text-[8px] font-mono text-white/20">
                      <span>{article.date}</span>
                      <span>{article.readTime}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[8px] font-mono text-white/20">
                      <Eye className="h-2.5 w-2.5" />
                      {(article.views / 1000).toFixed(1)}K
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Trending sidebar CTA */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="mt-12 border border-primary/20 bg-primary/4 p-6 text-center"
        style={{ clipPath: clip(12) }}>
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest mb-2">/// BÜLTEN</div>
        <h3 className="font-mono font-black text-lg text-white mb-2">Gaming Haberlerini Kaçırma</h3>
        <p className="text-[11px] text-white/30 mb-4">Haftada bir bülten — spam yok, sadece sektörün en iyi haberleri.</p>
        <div className="flex gap-2 max-w-sm mx-auto">
          <input type="email" placeholder="e-posta adresin" className="flex-1 px-3 py-2 text-sm bg-black/60 border border-white/10 text-white/70 placeholder:text-white/15 outline-none focus:border-primary/40 transition-colors"
            style={{ clipPath: clip(6) }} />
          <button className="px-4 py-2 font-black text-[10px] uppercase tracking-widest text-black bg-primary transition-all"
            style={{ clipPath: clip(6) }}>
            Abone Ol
          </button>
        </div>
      </motion.div>
    </div>
  );
}
