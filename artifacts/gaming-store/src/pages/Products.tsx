import { useState, useMemo, useEffect } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search, SlidersHorizontal, X, ChevronDown, LayoutGrid, List,
  Tag, Zap, Star, Package
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SORT_OPTIONS = [
  { value: "popular", label: "En Popüler" },
  { value: "newest", label: "En Yeniler" },
  { value: "price_asc", label: "Ucuzdan Pahalıya" },
  { value: "price_desc", label: "Pahalıdan Ucuza" },
];

const PRICE_MAX = 200000;
const PRICE_PRESETS = [
  { label: "<10K", lo: 0, hi: 10000 },
  { label: "10-30K", lo: 10000, hi: 30000 },
  { label: "30-60K", lo: 30000, hi: 60000 },
  { label: "60K+", lo: 60000, hi: PRICE_MAX },
];

function PriceRangeSlider({ lo, hi, onLoChange, onHiChange }: {
  lo: number; hi: number; onLoChange: (v: number) => void; onHiChange: (v: number) => void;
}) {
  const loP = (lo / PRICE_MAX) * 100;
  const hiP = (hi / PRICE_MAX) * 100;
  const active = lo > 0 || hi < PRICE_MAX;

  return (
    <div>
      <style>{`
        .pr-slider input[type=range]{-webkit-appearance:none;appearance:none;position:absolute;width:100%;height:4px;top:50%;transform:translateY(-50%);margin:0;background:transparent;pointer-events:none}
        .pr-slider input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:14px;height:14px;background:#00ff41;cursor:pointer;pointer-events:all;clip-path:polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))}
        .pr-slider input[type=range]::-moz-range-thumb{width:14px;height:14px;background:#00ff41;cursor:pointer;pointer-events:all;border:none;border-radius:0}
        .pr-slider input[type=range]::-webkit-slider-runnable-track{background:transparent}
      `}</style>

      <div className="flex justify-between text-[9px] font-mono mb-1.5">
        <span style={{ color: active ? "#00ff41" : "rgba(255,255,255,0.25)" }}>
          {lo === 0 ? "0 ₺" : `${(lo / 1000).toFixed(0)}K ₺`}
        </span>
        <span className="text-white/25">
          {hi >= PRICE_MAX ? "200K+ ₺" : `${(hi / 1000).toFixed(0)}K ₺`}
        </span>
      </div>

      <div className="pr-slider relative h-5 flex items-center">
        <div className="absolute w-full h-[3px] bg-white/8" />
        <div className="absolute h-[3px]"
          style={{ left: `${loP}%`, right: `${100 - hiP}%`, background: active ? "#00ff41" : "rgba(255,255,255,0.15)" }} />
        <input type="range" min={0} max={PRICE_MAX} step={1000} value={lo}
          style={{ zIndex: lo > PRICE_MAX - 5000 ? 5 : 3 }}
          onChange={e => onLoChange(Math.min(Number(e.target.value), hi - 5000))} />
        <input type="range" min={0} max={PRICE_MAX} step={1000} value={hi}
          style={{ zIndex: 4 }}
          onChange={e => onHiChange(Math.max(Number(e.target.value), lo + 5000))} />
      </div>

      <div className="flex gap-1 mt-2.5 flex-wrap">
        <button
          onClick={() => { onLoChange(0); onHiChange(PRICE_MAX); }}
          className="px-1.5 py-0.5 text-[8px] font-mono font-black border transition-all"
          style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))", borderColor: !active ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.08)", color: !active ? "#00ff41" : "rgba(255,255,255,0.25)", background: !active ? "rgba(0,255,65,0.08)" : "transparent" }}>
          Tümü
        </button>
        {PRICE_PRESETS.map(p => {
          const isActive = lo === p.lo && hi === p.hi;
          return (
            <button key={p.label} onClick={() => { onLoChange(p.lo); onHiChange(p.hi); }}
              className="px-1.5 py-0.5 text-[8px] font-mono font-black border transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))", borderColor: isActive ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.08)", color: isActive ? "#00ff41" : "rgba(255,255,255,0.25)", background: isActive ? "rgba(0,255,65,0.08)" : "transparent" }}>
              {p.label} ₺
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Products() {
  const searchParams = new URLSearchParams(window.location.search);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [isReadySystem, setIsReadySystem] = useState(searchParams.get("isReadySystem") === "true");
  const [newArrival, setNewArrival] = useState(searchParams.get("newArrival") === "true");
  const [featured, setFeatured] = useState(searchParams.get("featured") === "true");
  const [sort, setSort] = useState<any>(searchParams.get("sort") || "popular");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    searchParams.get("brand") ? [searchParams.get("brand")!] : []
  );
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(12);

  const { data: categories } = useListCategories();
  const { data: productData, isLoading } = useListProducts({
    search: search || undefined,
    category: category || undefined,
    isReadySystem: isReadySystem || undefined,
    newArrival: newArrival || undefined,
    featured: featured || undefined,
    sort,
    limit: 50,
  } as any);

  // Reset visible count when filters change
  useEffect(() => { setVisibleCount(12); }, [search, category, sort, minPrice, maxPrice, selectedBrands.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps  

  // Extract unique brands
  const allBrands = useMemo(() => {
    if (!productData?.products) return [];
    return Array.from(new Set(productData.products.map((p) => p.brand))).sort();
  }, [productData]);

  // Client-side brand + price + rating + stock filter
  const filtered = useMemo(() => {
    if (!productData?.products) return [];
    return productData.products.filter((p) => {
      if (selectedBrands.length && !selectedBrands.includes(p.brand)) return false;
      if (minPrice > 0 && p.price < minPrice) return false;
      if (maxPrice < PRICE_MAX && p.price > maxPrice) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (inStockOnly && p.stock === 0) return false;
      return true;
    });
  }, [productData, selectedBrands, minPrice, maxPrice, minRating, inStockOnly]);

  const activeCount = [category, isReadySystem, newArrival, featured, selectedBrands.length > 0, minPrice > 0, maxPrice < PRICE_MAX, minRating > 0, inStockOnly].filter(Boolean).length;

  const clearAll = () => {
    setSearch(""); setCategory(""); setIsReadySystem(false);
    setNewArrival(false); setFeatured(false); setSort("popular");
    setMinPrice(0); setMaxPrice(PRICE_MAX); setSelectedBrands([]); setMinRating(0); setInStockOnly(false);
  };

  const toggleBrand = (b: string) =>
    setSelectedBrands((prev) => prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// KATEGORİ</span>
            {category && <span className="text-[9px] font-mono text-primary/60 uppercase tracking-widest">/ {category}</span>}
          </div>
          <h1 className="font-mono font-black text-2xl tracking-wide text-white">
            {category ? category.toUpperCase().replace(/-/g, " ") : "TÜM ÜRÜNLER"}
          </h1>
          {!isLoading && (
            <p className="text-[11px] text-white/30 font-mono mt-0.5">
              {filtered.length} / {productData?.total ?? 0} ürün gösteriliyor
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/25" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ürün, marka, model ara..."
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-white/4 border border-white/10 text-white/70 placeholder:text-white/20 outline-none focus:border-primary/40 transition-colors"
              style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}
            />
          </div>

          {/* View toggle */}
          <div className="flex border border-white/10"
            style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
            {(["grid", "list"] as const).map((m) => (
              <button key={m} onClick={() => setViewMode(m)}
                className="p-2 transition-colors"
                style={{ background: viewMode === m ? "rgba(0,255,65,0.1)" : "transparent" }}>
                {m === "grid" ? <LayoutGrid className="h-3.5 w-3.5" style={{ color: viewMode === m ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
                  : <List className="h-3.5 w-3.5" style={{ color: viewMode === m ? "#00ff41" : "rgba(255,255,255,0.3)" }} />}
              </button>
            ))}
          </div>

          {/* Mobile filter toggle */}
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="md:hidden flex items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase border border-white/10 text-white/40"
            style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {activeCount > 0 && <span className="bg-primary text-black text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center">{activeCount}</span>}
          </button>
        </div>
      </div>

      {/* ── Quick filter chips ── */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="text-[8px] font-mono font-black text-white/20 uppercase tracking-widest shrink-0">Hızlı:</span>
        {[
          { label: "⚡ RTX 4090", filter: () => { clearAll(); setSearch("RTX 4090"); } },
          { label: "🔥 Ryzen 9", filter: () => { clearAll(); setSearch("Ryzen 9"); } },
          { label: "💾 DDR5 RAM", filter: () => { clearAll(); setSearch("DDR5"); } },
          { label: "🖥 Hazır PC", filter: () => { clearAll(); setCategory("hazir-sistemler"); } },
          { label: "❄ Soğutma", filter: () => { clearAll(); setCategory("sogutma"); } },
          { label: "🎮 Yeni Gelenler", filter: () => { clearAll(); setNewArrival(true); } },
          { label: "🏷 İndirimli", filter: () => { clearAll(); setFeatured(true); } },
          { label: "✅ Stokta Var", filter: () => setInStockOnly(v => !v), active: inStockOnly },
        ].map(({ label, filter, active }) => (
          <motion.button
            key={label}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={filter}
            className="px-2.5 py-1 text-[9px] font-mono font-black uppercase tracking-wider border transition-all"
            style={{
              clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
              borderColor: active ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.08)",
              color: active ? "#00ff41" : "rgba(255,255,255,0.3)",
              background: active ? "rgba(0,255,65,0.08)" : "transparent",
            }}
          >
            {label}
          </motion.button>
        ))}
        {activeCount > 0 && (
          <motion.button
            whileHover={{ scale: 1.04 }}
            onClick={clearAll}
            className="px-2.5 py-1 text-[9px] font-mono font-black uppercase tracking-wider border border-secondary/25 text-secondary/60 hover:border-secondary/50 hover:text-secondary transition-all"
            style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}
          >
            ✕ Temizle ({activeCount})
          </motion.button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* ── Filter sidebar ── */}
        <aside className={`w-full md:w-56 shrink-0 ${showMobileFilters ? "block" : "hidden md:block"}`}>
          <div className="sticky top-24 border border-white/8 bg-[#0a0a0a] overflow-hidden"
            style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>

            {/* Sidebar header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/6 bg-primary/4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] font-mono font-black text-primary/80 uppercase tracking-widest">FİLTRELER</span>
                {activeCount > 0 && (
                  <span className="bg-primary text-black text-[8px] font-black px-1.5 py-0.5 rounded-full">{activeCount}</span>
                )}
              </div>
              {activeCount > 0 && (
                <button onClick={clearAll} className="text-[9px] text-secondary/70 hover:text-secondary transition-colors font-mono">
                  Temizle
                </button>
              )}
            </div>

            <div className="p-4 space-y-5">
              {/* Sort */}
              <div>
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// SIRALAMA</p>
                <div className="space-y-1">
                  {SORT_OPTIONS.map((opt) => (
                    <button key={opt.value} onClick={() => setSort(opt.value)}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-left text-[10px] font-bold transition-all"
                      style={{
                        background: sort === opt.value ? "rgba(0,255,65,0.08)" : "transparent",
                        borderLeft: sort === opt.value ? "2px solid #00ff41" : "2px solid transparent",
                        color: sort === opt.value ? "#00ff41" : "rgba(255,255,255,0.4)",
                      }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div>
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// KATEGORİ</p>
                <div className="space-y-1">
                  <button onClick={() => setCategory("")}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-left text-[10px] font-bold transition-all"
                    style={{
                      background: category === "" ? "rgba(0,255,65,0.08)" : "transparent",
                      borderLeft: category === "" ? "2px solid #00ff41" : "2px solid transparent",
                      color: category === "" ? "#00ff41" : "rgba(255,255,255,0.4)",
                    }}>
                    Tümü
                  </button>
                  {categories?.map((cat) => (
                    <button key={cat.slug} onClick={() => setCategory(category === cat.slug ? "" : cat.slug)}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[10px] font-bold transition-all"
                      style={{
                        background: category === cat.slug ? "rgba(0,255,65,0.08)" : "transparent",
                        borderLeft: category === cat.slug ? "2px solid #00ff41" : "2px solid transparent",
                        color: category === cat.slug ? "#00ff41" : "rgba(255,255,255,0.4)",
                      }}>
                      <span className="truncate">{cat.name}</span>
                      <span className="text-white/15 text-[8px] shrink-0">{cat.productCount}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div>
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// FİYAT ARALIĞI</p>
                <PriceRangeSlider
                  lo={minPrice}
                  hi={maxPrice}
                  onLoChange={setMinPrice}
                  onHiChange={setMaxPrice}
                />
              </div>

              {/* Brands */}
              {allBrands.length > 0 && (
                <div>
                  <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// MARKA</p>
                  <div className="flex flex-wrap gap-1.5">
                    {allBrands.map((brand) => {
                      const active = selectedBrands.includes(brand);
                      return (
                        <button key={brand} onClick={() => toggleBrand(brand)}
                          className="px-2 py-0.5 text-[9px] font-bold transition-all border"
                          style={{
                            clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                            background: active ? "rgba(0,255,65,0.12)" : "transparent",
                            borderColor: active ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.1)",
                            color: active ? "#00ff41" : "rgba(255,255,255,0.35)",
                          }}>
                          {brand}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Rating filter */}
              <div>
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// MİN. PUAN</p>
                <div className="flex gap-1">
                  {[3, 4, 5].map((r) => (
                    <button key={r}
                      onClick={() => setMinRating(minRating === r ? 0 : r)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[9px] font-black border transition-all"
                      style={{
                        clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                        background: minRating === r ? "rgba(0,255,65,0.10)" : "transparent",
                        borderColor: minRating === r ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.08)",
                        color: minRating === r ? "#00ff41" : "rgba(255,255,255,0.3)",
                      }}>
                      <Star className="h-2.5 w-2.5 shrink-0" style={{ fill: minRating === r ? "#00ff41" : "transparent" }} />
                      {r}+
                    </button>
                  ))}
                </div>
              </div>

              {/* Stock filter */}
              <div>
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// STOK</p>
                <button onClick={() => setInStockOnly(v => !v)}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-[10px] font-bold transition-all border"
                  style={{
                    background: inStockOnly ? "rgba(0,255,65,0.08)" : "transparent",
                    borderColor: inStockOnly ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
                    color: inStockOnly ? "#00ff41" : "rgba(255,255,255,0.4)",
                    clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                  }}>
                  <div className="w-3 h-3 border flex items-center justify-center shrink-0"
                    style={{ borderColor: inStockOnly ? "#00ff41" : "rgba(255,255,255,0.2)", background: inStockOnly ? "rgba(0,255,65,0.2)" : "transparent" }}>
                    {inStockOnly && <div className="w-1.5 h-1.5 bg-primary" />}
                  </div>
                  Yalnızca Stokta Olanlar
                </button>
              </div>

              {/* Quick filters */}
              <div>
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// ÖZEL</p>
                {[
                  { id: "ready", label: "Hazır Sistemler", icon: Package, active: isReadySystem, toggle: () => setIsReadySystem(!isReadySystem) },
                  { id: "new", label: "Yeni Ürünler", icon: Zap, active: newArrival, toggle: () => setNewArrival(!newArrival) },
                  { id: "feat", label: "Öne Çıkanlar", icon: Star, active: featured, toggle: () => setFeatured(!featured) },
                ].map(({ id, label, icon: Icon, active, toggle }) => (
                  <button key={id} onClick={toggle}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-left text-[10px] font-bold transition-all mb-1"
                    style={{
                      background: active ? "rgba(0,255,65,0.08)" : "transparent",
                      borderLeft: active ? "2px solid #00ff41" : "2px solid transparent",
                      color: active ? "#00ff41" : "rgba(255,255,255,0.4)",
                    }}>
                    <Icon className="h-3 w-3 shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* ── Product grid ── */}
        <div className="flex-1 min-w-0">
          {/* Active filter chips */}
          {(selectedBrands.length > 0 || minPrice || maxPrice) && (
            <div className="flex flex-wrap gap-2 mb-4">
              {selectedBrands.map((b) => (
                <div key={b} className="flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-bold border border-primary/30 bg-primary/6 text-primary"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                  <Tag className="h-2.5 w-2.5" /> {b}
                  <button onClick={() => toggleBrand(b)}><X className="h-2.5 w-2.5 ml-0.5" /></button>
                </div>
              ))}
              {(minPrice || maxPrice) && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-bold border border-primary/30 bg-primary/6 text-primary"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                  {minPrice && `${minPrice} ₺`} — {maxPrice && `${maxPrice} ₺`}
                  <button onClick={() => { setMinPrice(""); setMaxPrice(""); }}><X className="h-2.5 w-2.5 ml-0.5" /></button>
                </div>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {Array(9).fill(0).map((_, i) => <Skeleton key={i} className="aspect-square w-full bg-white/4" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/8"
              style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
              <Search className="h-12 w-12 text-white/8 mb-4" />
              <h3 className="font-mono font-black text-lg text-white/25 mb-1">Ürün Bulunamadı</h3>
              <p className="text-xs text-white/15 mb-6">Filtreleri değiştirerek tekrar deneyin.</p>
              <button onClick={clearAll}
                className="px-5 py-2 text-xs font-black uppercase tracking-widest border border-primary/30 text-primary hover:bg-primary/10 transition-colors"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                Filtreleri Temizle
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                  {filtered.slice(0, visibleCount).map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2, delay: Math.min(idx, 8) * 0.03 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              {filtered.length > visibleCount && (
                <div className="flex flex-col items-center gap-3 mt-8">
                  <p className="text-[9px] font-mono text-white/20 uppercase tracking-widest">
                    {visibleCount} / {filtered.length} ürün gösteriliyor
                  </p>
                  <div className="w-48 h-px bg-white/6 relative">
                    <div className="absolute inset-y-0 left-0 bg-primary/40 transition-all"
                      style={{ width: `${(visibleCount / filtered.length) * 100}%` }} />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="flex items-center gap-2 px-8 py-3 font-mono font-black text-xs uppercase tracking-widest border border-primary/30 text-primary hover:bg-primary/8 transition-all"
                    style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}
                  >
                    <Package className="h-3.5 w-3.5" />
                    Daha Fazla Yükle (+12)
                  </motion.button>
                </div>
              )}
              {filtered.length > 0 && filtered.length <= visibleCount && visibleCount > 12 && (
                <p className="text-center text-[9px] font-mono text-white/15 mt-6">
                  — Tüm {filtered.length} ürün gösteriliyor —
                </p>
              )}
            </>
          ) : (
            /* List view */
            <div className="space-y-2">
              {filtered.slice(0, visibleCount).map((product, idx) => {
                const discount = product.originalPrice
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
                return (
                  <motion.a
                    key={product.id}
                    href={`/products/${product.id}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    className="flex items-center gap-4 p-3 border border-white/8 bg-[#0d0d0d] hover:border-primary/40 transition-colors group"
                    style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}
                  >
                    <div className="w-16 h-16 bg-black/50 flex items-center justify-center shrink-0 border border-white/5">
                      <img src={product.imageUrl} alt={product.name} className="max-w-full max-h-full object-contain p-1" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[9px] font-mono text-white/30 uppercase mb-0.5">{product.brand}</div>
                      <p className="text-sm font-bold text-white/75 group-hover:text-white transition-colors truncate"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {Array(5).fill(0).map((_, i) => (
                          <Star key={i} className={`h-2.5 w-2.5 ${i < Math.round(product.rating) ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
                        ))}
                        <span className="text-[9px] text-white/25">({product.reviewCount})</span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      {discount > 0 && <div className="text-[9px] font-black text-secondary mb-0.5">%{discount} İNDİRİM</div>}
                      <div className="font-mono font-black text-base" style={{ color: "#00ff41", textShadow: "0 0 8px rgba(0,255,65,0.3)" }}>
                        {product.price.toLocaleString("tr-TR")} ₺
                      </div>
                    </div>
                  </motion.a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
