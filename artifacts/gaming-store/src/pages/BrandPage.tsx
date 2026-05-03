import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { ArrowLeft, Package, Star, ExternalLink, Globe, Calendar, MapPin } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface BrandData {
  brand: {
    id: number; slug: string; name: string; logo?: string; coverColor: string;
    description?: string; heroText?: string; founded?: string; origin?: string; featured: boolean;
  };
  products: any[];
}

export function BrandPage() {
  const params = useParams<{ slug: string }>();
  const [data, setData] = useState<BrandData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true); setError(false);
    fetch(`${BASE}/api/brands/${params.slug}`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, [params.slug]);

  if (loading) return (
    <div className="container mx-auto px-4 py-12">
      <Skeleton className="h-48 w-full bg-white/5 mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1,2,3,4,5,6,7,8].map(i => <Skeleton key={i} className="h-64 bg-white/4" />)}
      </div>
    </div>
  );

  if (error || !data) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="text-white/30 font-mono">Marka bulunamadı</p>
      <Link href="/brands"><button className="mt-4 px-6 py-2 text-xs font-mono font-black text-primary border border-primary/30 hover:border-primary/60 transition-colors">← Markalar</button></Link>
    </div>
  );

  const { brand, products } = data;
  const color = brand.coverColor ?? "#00ff41";

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-white/8"
        style={{ background: `linear-gradient(135deg, #080808 0%, ${color}12 50%, #080808 100%)` }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: `linear-gradient(${color}08 1px, transparent 1px), linear-gradient(90deg, ${color}08 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="absolute top-0 left-0 w-1/3 h-full opacity-20 pointer-events-none"
          style={{ background: `radial-gradient(ellipse at 0% 50%, ${color}30, transparent 70%)` }} />

        <div className="container mx-auto px-4 py-14 relative z-10">
          <Link href="/brands">
            <button className="flex items-center gap-1.5 text-[9px] font-mono text-white/30 hover:text-primary transition-colors mb-6">
              <ArrowLeft className="h-3 w-3" /> Tüm Markalar
            </button>
          </Link>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            {/* Brand identity */}
            <div className="flex-1">
              <div className="text-[9px] font-mono uppercase tracking-[0.4em] mb-2" style={{ color: `${color}90` }}>
                /// MARKA SAYFASI
              </div>
              <h1 className="font-black text-5xl md:text-7xl mb-3"
                style={{ fontFamily: "'Orbitron',sans-serif", color, textShadow: `0 0 40px ${color}40` }}>
                {brand.name}
              </h1>
              {brand.heroText && (
                <p className="text-lg text-white/50 font-mono mb-4">{brand.heroText}</p>
              )}
              {brand.description && (
                <p className="text-sm text-white/40 max-w-2xl leading-relaxed">{brand.description}</p>
              )}
              <div className="flex items-center gap-6 mt-5 flex-wrap">
                {brand.founded && (
                  <div className="flex items-center gap-2 text-[10px] font-mono text-white/30">
                    <Calendar className="h-3 w-3" style={{ color }} />
                    Kuruluş: <span className="text-white/50">{brand.founded}</span>
                  </div>
                )}
                {brand.origin && (
                  <div className="flex items-center gap-2 text-[10px] font-mono text-white/30">
                    <MapPin className="h-3 w-3" style={{ color }} />
                    Köken: <span className="text-white/50">{brand.origin}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-[10px] font-mono text-white/30">
                  <Package className="h-3 w-3" style={{ color }} />
                  <span className="text-white/50">{products.length} ürün</span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 shrink-0">
              {[
                { label: "Ürün", value: products.length },
                { label: "Ort. Puan", value: products.length ? (products.reduce((s, p) => s + p.rating, 0) / products.length).toFixed(1) : "—" },
                { label: "Min. Fiyat", value: products.length ? `${Math.min(...products.map(p => p.price)).toLocaleString("tr-TR")} ₺` : "—" },
                { label: "Stokta", value: products.filter(p => p.stock > 0).length },
              ].map(s => (
                <div key={s.label} className="px-4 py-3 border text-center"
                  style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))", borderColor: `${color}25`, background: `${color}06` }}>
                  <div className="font-mono font-black text-lg" style={{ color }}>{s.value}</div>
                  <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Products grid */}
      <div className="container mx-auto px-4 py-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1 h-5" style={{ background: color }} />
          <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">
            {brand.name.toUpperCase()} ÜRÜNLERİ — {products.length} SONUÇ
          </span>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        {products.length === 0 ? (
          <div className="py-20 text-center text-white/20 font-mono text-sm">Bu markaya ait ürün bulunamadı.</div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {products.map((product, i) => (
              <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
