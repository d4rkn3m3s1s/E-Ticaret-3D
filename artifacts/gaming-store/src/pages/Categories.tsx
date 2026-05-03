import { useState } from "react";
import { Link } from "wouter";
import { useListCategories } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Cpu, Monitor, HardDrive, Fan, Wifi, Briefcase, Code2, Package, ChevronRight, Search, LayoutGrid } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ICON_MAP: Record<string, React.ElementType> = {
  "bilgisayar-parcalari": Cpu,
  "oem-paketler": Package,
  "bilgisayar": Monitor,
  "cevre-birimleri": Briefcase,
  "depolama": HardDrive,
  "oyun-ve-hobi": Monitor,
  "network": Wifi,
  "ofis-urunleri": Briefcase,
  "yazilim": Code2,
  "kendin-topla": Fan,
};

const COLOR_MAP: Record<number, { from: string; accent: string }> = {
  0: { from: "rgba(0,255,65,0.06)", accent: "#00ff41" },
  1: { from: "rgba(255,50,20,0.06)", accent: "#ff3214" },
  2: { from: "rgba(0,200,255,0.06)", accent: "#00c8ff" },
  3: { from: "rgba(255,200,0,0.06)", accent: "#ffc800" },
  4: { from: "rgba(180,0,255,0.06)", accent: "#b400ff" },
  5: { from: "rgba(0,255,65,0.06)", accent: "#00ff41" },
  6: { from: "rgba(255,50,20,0.06)", accent: "#ff3214" },
  7: { from: "rgba(0,200,255,0.06)", accent: "#00c8ff" },
  8: { from: "rgba(255,200,0,0.06)", accent: "#ffc800" },
  9: { from: "rgba(180,0,255,0.06)", accent: "#b400ff" },
};

export function Categories() {
  const { data: categories, isLoading } = useListCategories();
  const [search, setSearch] = useState("");

  const filtered = categories?.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  ) ?? [];
  const totalProducts = categories?.reduce((sum, c) => sum + c.productCount, 0) ?? 0;

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-[1px] flex-1 bg-white/5" />
          <span className="text-[9px] font-mono font-black text-white/20 uppercase tracking-[0.3em]">/// KATALOG</span>
          <div className="h-[1px] flex-1 bg-white/5" />
        </div>
        <h1 className="font-mono font-black text-4xl tracking-[0.05em] text-center"
          style={{ textShadow: "0 0 30px rgba(0,255,65,0.2)" }}>
          KATEGORİLER
        </h1>
        <p className="text-sm text-white/30 text-center mt-2 max-w-xl mx-auto">
          Türkiye'nin en geniş gaming donanım kataloğu. CPU'dan GPU'ya, RAM'den depolamaya.
        </p>

        {/* Stats row */}
        <div className="flex items-center justify-center gap-6 mt-5">
          {[
            { label: "Kategori", value: categories?.length ?? 0 },
            { label: "Toplam Ürün", value: totalProducts },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <div className="font-mono font-black text-2xl text-primary" style={{ textShadow: "0 0 12px rgba(0,255,65,0.4)" }}>
                {value}+
              </div>
              <div className="text-[9px] text-white/25 uppercase tracking-widest">{label}</div>
            </div>
          ))}
        </div>

        {/* Search bar */}
        <div className="flex items-center gap-3 mt-6 max-w-sm mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/25 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kategori ara..."
              className="w-full pl-9 pr-3 py-2.5 text-[11px] font-mono bg-[#0d0d0d] border border-white/10 text-white/60 placeholder:text-white/20 outline-none focus:border-primary/40 transition-colors"
              style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}
            />
          </div>
          {search && (
            <button onClick={() => setSearch("")}
              className="px-3 py-2.5 text-[9px] font-mono text-secondary/70 border border-secondary/20 hover:border-secondary/50 transition-colors"
              style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
              Temizle
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array(10).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full bg-white/4" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center border border-dashed border-white/8">
          <LayoutGrid className="h-12 w-12 text-white/10" />
          <p className="text-sm text-white/25 font-mono">"{search}" için kategori bulunamadı.</p>
          <button onClick={() => setSearch("")} className="text-[10px] text-primary/60 hover:text-primary font-mono">Filtreyi kaldır</button>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((cat, idx) => {
            const Icon = ICON_MAP[cat.slug] ?? Cpu;
            const colors = COLOR_MAP[idx % 10];
            return (
              <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="group relative cursor-pointer h-48 flex flex-col items-center justify-center border border-white/8 hover:border-opacity-60 transition-all duration-200 overflow-hidden"
                  style={{
                    background: "#0d0d0d",
                    clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))",
                    borderColor: "rgba(255,255,255,0.08)",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = colors.accent + "60"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; }}
                >
                  {/* Background glow on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ background: `radial-gradient(ellipse at 50% 50%, ${colors.from} 0%, transparent 70%)` }} />

                  {/* Grid texture */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      backgroundImage: `linear-gradient(${colors.accent}08 1px, transparent 1px), linear-gradient(90deg, ${colors.accent}08 1px, transparent 1px)`,
                      backgroundSize: "20px 20px",
                    }} />

                  {/* Corner accents */}
                  <div className="absolute top-0 right-[12px] w-[12px] h-[12px] border-t-[1px] border-r-[1px] transition-all duration-200 pointer-events-none"
                    style={{ borderColor: colors.accent + "40" }} />
                  <div className="absolute bottom-0 left-[12px] w-[12px] h-[12px] border-b-[1px] border-l-[1px] transition-all duration-200 pointer-events-none"
                    style={{ borderColor: colors.accent + "20" }} />

                  {/* Product count badge */}
                  <div className="absolute top-2.5 left-2.5 z-10">
                    <div className="px-1.5 py-0.5 text-[8px] font-mono font-black border"
                      style={{
                        background: colors.from,
                        borderColor: colors.accent + "40",
                        color: colors.accent,
                        clipPath: "polygon(0 0, calc(100% - 3px) 0, 100% 3px, 100% 100%, 3px 100%, 0 calc(100% - 3px))",
                      }}>
                      {cat.productCount}
                    </div>
                  </div>

                  {/* Icon */}
                  <div className="relative z-10 w-14 h-14 flex items-center justify-center border mb-3 transition-all duration-300 group-hover:scale-110"
                    style={{
                      clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                      background: colors.from,
                      borderColor: colors.accent + "40",
                    }}>
                    <Icon className="w-6 h-6 transition-colors duration-300" style={{ color: colors.accent }} />
                  </div>

                  {/* Name */}
                  <h3 className="relative z-10 font-mono font-black text-sm text-center px-3 leading-tight transition-colors duration-300 group-hover:text-white text-white/60"
                    style={{ letterSpacing: "0.05em" }}>
                    {cat.name.toUpperCase()}
                  </h3>

                  {/* "Keşfet" arrow */}
                  <div className="relative z-10 flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-200">
                    <span className="text-[9px] font-mono font-black" style={{ color: colors.accent }}>keşfet</span>
                    <ChevronRight className="h-2.5 w-2.5" style={{ color: colors.accent }} />
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
        </AnimatePresence>
      )}

      {/* Bottom CTA */}
      {!isLoading && (
        <>
          {/* Hot categories highlight */}
          {categories && categories.length > 0 && (
            <div className="mt-10 mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-white/5" />
                <span className="text-[8px] font-mono text-white/15 uppercase tracking-widest">/// KATEGORİ LİDERLERİ</span>
                <div className="flex-1 h-px bg-white/5" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[...categories].sort((a, b) => b.productCount - a.productCount).slice(0, 3).map((cat, i) => {
                  const colors = COLOR_MAP[i];
                  const Icon = ICON_MAP[cat.slug] ?? Cpu;
                  return (
                    <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                      <div className="flex items-center gap-3 p-3 border border-white/8 hover:border-opacity-50 transition-all cursor-pointer"
                        style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))", borderColor: `${colors.accent}25`, background: `${colors.accent}06` }}>
                        <div className="w-8 h-8 flex items-center justify-center border shrink-0" style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))", borderColor: `${colors.accent}40`, background: `${colors.accent}12` }}>
                          <Icon className="w-4 h-4" style={{ color: colors.accent }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] font-black font-mono truncate" style={{ color: colors.accent }}>{cat.name.toUpperCase()}</div>
                          <div className="text-[8px] font-mono text-white/25">{cat.productCount} ürün</div>
                        </div>
                        <div className="text-[8px] font-mono" style={{ color: colors.accent }}>#{i + 1}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link href="/products">
              <motion.button
                whileHover={{ scale: 1.02 }}
                className="px-8 py-3 font-mono font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
                style={{
                  clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
                  boxShadow: "0 0 20px rgba(0,255,65,0.2)",
                }}
              >
                Tüm Ürünleri Gör →
              </motion.button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
