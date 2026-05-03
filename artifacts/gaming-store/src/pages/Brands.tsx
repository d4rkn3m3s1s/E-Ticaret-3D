import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Globe, Package, Star, TrendingUp, Layers, Search, X } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Brand {
  id: number; slug: string; name: string; logo?: string; coverColor: string;
  description?: string; heroText?: string; founded?: string; origin?: string;
  featured: boolean; productCount?: number;
}

const BRAND_ICONS: Record<string, string> = {
  nvidia: "🟢", asus: "🔴", msi: "🔴", corsair: "🟡", kingston: "🔵",
  samsung: "🔵", amd: "🟠", intel: "🔵", seagate: "🟤", "western-digital": "🟢",
  "g.skill": "🟣", nzxt: "🔵", "be quiet!": "⚫", coolermaster: "🔵", gigabyte: "🔴",
};

export function Brands() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/brands`)
      .then(r => r.json())
      .then(d => { setBrands(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = brands.filter(b => {
    const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase()) || (b.description ?? "").toLowerCase().includes(search.toLowerCase());
    const matchFeat = !showFeaturedOnly || b.featured;
    return matchSearch && matchFeat;
  });

  const totalProducts = brands.reduce((acc, b) => acc + (b.productCount ?? 0), 0);
  const featuredCount = brands.filter(b => b.featured).length;

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-6 bg-primary" />
          <span className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// MARKA DİZİNİ</span>
        </div>
        <h1 className="font-black text-3xl text-white tracking-wider mb-1" style={{ fontFamily: "'Orbitron',sans-serif" }}>MARKALAR</h1>
        <p className="text-sm text-white/30">Dünyanın önde gelen gaming donanım markalarını keşfet</p>
      </div>

      {/* Stats bar */}
      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          {[
            { icon: Layers, label: "Toplam Marka", value: brands.length, color: "#00ff41" },
            { icon: Star, label: "Öne Çıkan", value: featuredCount, color: "#f59e0b" },
            { icon: Package, label: "Toplam Ürün", value: totalProducts || "—", color: "#3b82f6" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-3 p-3 border border-white/6"
              style={{ clipPath: clip(8), background: `${color}06` }}>
              <div className="p-2 border shrink-0" style={{ borderColor: `${color}30`, background: `${color}10` }}>
                <Icon className="h-4 w-4" style={{ color }} />
              </div>
              <div>
                <div className="font-black text-xl font-mono" style={{ color }}>{typeof value === "number" ? value.toLocaleString("tr-TR") : value}</div>
                <div className="text-[8px] text-white/25 uppercase tracking-widest font-mono">{label}</div>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2 flex-1 px-3 py-2 border border-white/10 bg-white/2"
          style={{ clipPath: clip(6) }}>
          <Search className="h-3.5 w-3.5 text-white/25 shrink-0" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Marka ara..."
            className="flex-1 bg-transparent text-xs text-white/60 placeholder:text-white/20 outline-none font-mono"
          />
          {search && <button onClick={() => setSearch("")} className="text-white/25 hover:text-white/60 transition-colors"><X className="h-3 w-3" /></button>}
        </div>
        <button
          onClick={() => setShowFeaturedOnly(v => !v)}
          className="flex items-center gap-2 px-3 py-2 border text-[9px] font-mono font-black uppercase tracking-widest transition-all"
          style={{
            clipPath: clip(6),
            borderColor: showFeaturedOnly ? "rgba(245,158,11,0.5)" : "rgba(255,255,255,0.1)",
            background: showFeaturedOnly ? "rgba(245,158,11,0.08)" : "transparent",
            color: showFeaturedOnly ? "#f59e0b" : "rgba(255,255,255,0.3)"
          }}>
          <Star className="h-3 w-3" />
          Öne Çıkanlar
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-52 bg-white/4" style={{ clipPath: clip(14) }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-white/8" style={{ clipPath: clip(16) }}>
          <Globe className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-white/25 text-sm font-mono">Marka bulunamadı</p>
          <button onClick={() => { setSearch(""); setShowFeaturedOnly(false); }} className="mt-3 text-[10px] text-primary/50 hover:text-primary transition-colors font-mono">Filtreleri Temizle</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((brand, i) => (
            <motion.div key={brand.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link href={`/brands/${brand.slug}`}>
                <div className="group relative overflow-hidden border transition-all cursor-pointer h-full"
                  style={{
                    clipPath: clip(14),
                    borderColor: `${brand.coverColor}15`,
                    background: `linear-gradient(135deg, #0d0d0d 0%, ${brand.coverColor}08 100%)`
                  }}>

                  {/* Hover glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ background: `radial-gradient(ellipse at 10% 10%, ${brand.coverColor}15, transparent 65%)` }} />

                  {/* Top accent line */}
                  <div className="absolute top-0 inset-x-0 h-0.5 opacity-60 group-hover:opacity-100 transition-opacity"
                    style={{ background: `linear-gradient(90deg, ${brand.coverColor}, transparent)` }} />

                  {/* Corner accents */}
                  <div className="absolute top-0 right-0 w-[14px] h-[14px] border-t-2 border-r-2 transition-colors"
                    style={{ borderColor: `${brand.coverColor}40` }} />
                  <div className="absolute bottom-0 left-0 w-[14px] h-[14px] border-b-2 border-l-2 transition-colors"
                    style={{ borderColor: `${brand.coverColor}20` }} />

                  {/* Featured badge */}
                  {brand.featured && (
                    <div className="absolute top-0 left-0">
                      <div className="px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-black"
                        style={{ background: brand.coverColor, clipPath: "polygon(0 0,100% 0,calc(100% - 6px) 100%,0 100%)" }}>
                        ÖNE ÇIKAN
                      </div>
                    </div>
                  )}

                  <div className="p-6 pt-7 flex flex-col h-full">
                    {/* Origin + icon */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-[9px] font-mono uppercase tracking-[0.3em]" style={{ color: `${brand.coverColor}70` }}>
                        {brand.origin ?? ""}
                      </div>
                      <span className="text-xl opacity-60">{BRAND_ICONS[brand.slug] ?? "🎮"}</span>
                    </div>

                    {/* Name */}
                    <h2 className="font-black text-3xl mb-1 group-hover:brightness-125 transition-all"
                      style={{ fontFamily: "'Orbitron',sans-serif", color: brand.coverColor }}>
                      {brand.name}
                    </h2>

                    {brand.heroText && <p className="text-[10px] font-mono text-white/40 mb-2">{brand.heroText}</p>}
                    {brand.description && (
                      <p className="text-xs text-white/25 leading-relaxed line-clamp-2 mb-4 flex-1">{brand.description}</p>
                    )}

                    {/* Stats footer */}
                    <div className="flex items-center justify-between mt-auto pt-3 border-t"
                      style={{ borderColor: `${brand.coverColor}15` }}>
                      <div className="flex items-center gap-3 text-[8px] font-mono text-white/25">
                        {brand.founded && <span>Est. {brand.founded}</span>}
                        {brand.productCount != null && brand.productCount > 0 && (
                          <span className="flex items-center gap-1 px-1.5 py-0.5 border"
                            style={{ clipPath: clip(3), borderColor: `${brand.coverColor}25`, background: `${brand.coverColor}08`, color: `${brand.coverColor}80` }}>
                            <Package className="h-2 w-2" />
                            {brand.productCount} ürün
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-mono transition-colors group-hover:text-primary text-white/30">
                        <span>Ürünleri Gör</span>
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Bottom CTA */}
      {!loading && filtered.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="mt-8 border border-primary/15 p-5 text-center"
          style={{ clipPath: clip(14), background: "linear-gradient(135deg, rgba(0,255,65,0.03) 0%, transparent 100%)" }}>
          <div className="text-[8px] font-mono text-primary/40 uppercase tracking-widest mb-1">/// TÜM MARKALAR</div>
          <p className="text-sm text-white/30 mb-3">Tüm markaların ürünlerini keşfetmek için ürünler sayfasına gidin</p>
          <Link href="/products">
            <button className="inline-flex items-center gap-2 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
              style={{ clipPath: clip(6) }}>
              <TrendingUp className="h-3.5 w-3.5" />
              Tüm Ürünleri İncele
            </button>
          </Link>
        </motion.div>
      )}
    </div>
  );
}
