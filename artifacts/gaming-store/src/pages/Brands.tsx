import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Globe, Package, Star } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Brand {
  id: number; slug: string; name: string; logo?: string; coverColor: string;
  description?: string; heroText?: string; founded?: string; origin?: string; featured: boolean;
}

export function Brands() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/brands`)
      .then(r => r.json())
      .then(d => { setBrands(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="text-[9px] font-mono text-white/20 uppercase tracking-widest mb-1">/// MARKA DİZİNİ</div>
        <h1 className="font-black text-3xl text-white" style={{ fontFamily: "'Orbitron',sans-serif" }}>MARKALAR</h1>
        <p className="text-sm text-white/30 mt-1">Dünyanın önde gelen gaming donanım markalarını keşfet</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 bg-white/4" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {brands.map((brand, i) => (
            <motion.div key={brand.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Link href={`/brands/${brand.slug}`}>
                <div className="group relative overflow-hidden border border-white/8 hover:border-primary/40 transition-all cursor-pointer"
                  style={{
                    clipPath: "polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px))",
                    background: `linear-gradient(135deg, #0d0d0d 0%, ${brand.coverColor}0a 100%)`
                  }}>
                  {/* Corner accent */}
                  <div className="absolute top-0 right-0 w-[14px] h-[14px] border-t-2 border-r-2 transition-colors pointer-events-none"
                    style={{ borderColor: `${brand.coverColor}40` }} />
                  <div className="absolute bottom-0 left-0 w-[14px] h-[14px] border-b-2 border-l-2 transition-colors pointer-events-none"
                    style={{ borderColor: `${brand.coverColor}20` }} />

                  {/* Glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                    style={{ background: `radial-gradient(ellipse at 0% 0%, ${brand.coverColor}12, transparent 70%)` }} />

                  {brand.featured && (
                    <div className="absolute top-0 left-0">
                      <div className="px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-black"
                        style={{ background: brand.coverColor, clipPath: "polygon(0 0,100% 0,calc(100% - 6px) 100%,0 100%)" }}>
                        ÖNE ÇIKAN
                      </div>
                    </div>
                  )}

                  <div className="p-6 pt-8">
                    <div className="text-[9px] font-mono uppercase tracking-[0.3em] mb-1" style={{ color: `${brand.coverColor}80` }}>
                      {brand.origin ?? ""}
                    </div>
                    <h2 className="font-black text-3xl mb-1" style={{ fontFamily: "'Orbitron',sans-serif", color: brand.coverColor }}>
                      {brand.name}
                    </h2>
                    {brand.heroText && <p className="text-[10px] font-mono text-white/40 mb-3">{brand.heroText}</p>}
                    {brand.description && (
                      <p className="text-xs text-white/30 leading-relaxed line-clamp-2 mb-4">{brand.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-[9px] font-mono text-white/25">
                      {brand.founded && <span>Est. {brand.founded}</span>}
                    </div>
                    <div className="flex items-center gap-1.5 mt-4 text-[10px] font-mono transition-colors group-hover:text-primary text-white/30">
                      <span>Ürünleri Gör</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
