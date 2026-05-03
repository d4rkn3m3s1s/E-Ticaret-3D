import { useState, useMemo, useEffect } from "react";
import { Link } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search, SlidersHorizontal, X, ChevronDown, LayoutGrid, List,
  Tag, Zap, Star, Package, TrendingUp, Scale, Trash2, Clock, Bell
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PRODUCTS_BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

function RecentlyViewedStrip({ ids, products }: { ids: number[]; products: { id: number; name: string; price: number; imageUrl?: string; brand?: string }[] }) {
  const recentProducts = ids.map(id => products.find(p => p.id === id)).filter(Boolean);
  if (recentProducts.length === 0) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="mt-8 mb-2 border-t border-white/6 pt-6">
      <div className="flex items-center gap-2 mb-3">
        <Clock className="h-3.5 w-3.5 text-white/25" />
        <span className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest">Son Görüntülenenler</span>
        <div className="flex-1 h-px bg-white/5" />
      </div>
      <div className="flex gap-2 flex-wrap">
        {recentProducts.slice(0, 6).map(p => p && (
          <Link key={p.id} href={`/products/${p.id}`}>
            <div className="flex items-center gap-2 px-2.5 py-1.5 border border-white/8 hover:border-primary/30 bg-white/2 hover:bg-primary/4 transition-all cursor-pointer"
              style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
              {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-6 h-6 object-contain opacity-70" />}
              <div>
                <div className="text-[9px] font-mono font-black text-white/50 max-w-[120px] truncate">{p.name}</div>
                <div className="text-[8px] font-mono text-primary/60">{p.price.toLocaleString("tr-TR")} ₺</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}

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

const clip = (n: number) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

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
  const [discountOnly, setDiscountOnly] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(12);
  const [headerVariant, setHeaderVariant] = useState<"hierarchy" | "interaction" | "accessibility">("interaction");
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [priceAlertEmail, setPriceAlertEmail] = useState("");
  const [priceAlertProduct, setPriceAlertProduct] = useState<string>("");
  const [recentlyViewed, setRecentlyViewed] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("tg_recently_viewed") ?? "[]"); } catch { return []; }
  });

  const trackView = (id: number) => {
    setRecentlyViewed(prev => {
      const next = [id, ...prev.filter(x => x !== id)].slice(0, 8);
      localStorage.setItem("tg_recently_viewed", JSON.stringify(next));
      return next;
    });
  };

  const toggleCompare = (id: number) => {
    setCompareIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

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
  const allBrands = useMemo((): string[] => {
    if (!productData?.products) return [];
    return Array.from(new Set(productData.products.map((p) => String(p.brand ?? "")))).filter(Boolean).sort();
  }, [productData]);

  // Top brand by product count
  const topBrand = useMemo(() => {
    if (!productData?.products) return null;
    const counts: Record<string, number> = {};
    productData.products.forEach(p => { counts[p.brand] = (counts[p.brand] ?? 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  }, [productData]);

  // Client-side brand + price + rating + stock + discount filter
  const filtered = useMemo(() => {
    if (!productData?.products) return [];
    return productData.products.filter((p) => {
      if (selectedBrands.length && !selectedBrands.includes(p.brand)) return false;
      if (minPrice > 0 && p.price < minPrice) return false;
      if (maxPrice < PRICE_MAX && p.price > maxPrice) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (inStockOnly && p.stock === 0) return false;
      if (discountOnly && !(p.originalPrice && p.originalPrice > p.price)) return false;
      return true;
    });
  }, [productData, selectedBrands, minPrice, maxPrice, minRating, inStockOnly, discountOnly]);

  const activeCount = [category, isReadySystem, newArrival, featured, selectedBrands.length > 0, minPrice > 0, maxPrice < PRICE_MAX, minRating > 0, inStockOnly, discountOnly].filter(Boolean).length;

  const clearAll = () => {
    setSearch(""); setCategory(""); setIsReadySystem(false);
    setNewArrival(false); setFeatured(false); setSort("popular");
    setMinPrice(0); setMaxPrice(PRICE_MAX); setSelectedBrands([]); setMinRating(0); setInStockOnly(false); setDiscountOnly(false);
  };

  const toggleBrand = (b: string) =>
    setSelectedBrands((prev) => prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]);

  const savePriceAlert = async () => {
    if (!priceAlertEmail || !priceAlertProduct) return;
    await fetch(`${PRODUCTS_BASE}/api/price-alerts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: priceAlertEmail, productId: Number(priceAlertProduct) }),
    });
    setPriceAlertEmail("");
    setPriceAlertProduct("");
  };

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

      {/* ── Trending Searches Banner ── */}
      {!search && !category && !isReadySystem && !newArrival && !featured && (
        <div className="flex items-center gap-3 mb-4 px-3 py-2 border border-white/6 bg-[#0a0a0a] overflow-x-auto" style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
          <div className="flex items-center gap-1.5 shrink-0">
            <TrendingUp className="h-3 w-3 text-primary/60" />
            <span className="text-[8px] font-mono font-black text-primary/50 uppercase tracking-widest">Trend:</span>
          </div>
          {[
            { term: "RTX 4090", count: "2.4K" },
            { term: "Ryzen 7 7700X", count: "1.8K" },
            { term: "DDR5 32GB", count: "1.2K" },
            { term: "Hazır Gaming PC", count: "987" },
            { term: "240mm AIO", count: "743" },
          ].map(({ term, count }) => (
            <button key={term} onClick={() => setSearch(term)}
              className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 border border-white/8 hover:border-primary/30 hover:bg-primary/5 transition-all text-[9px] font-mono"
              style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
              <span className="text-white/50">{term}</span>
              <span className="text-white/20">{count}</span>
            </button>
          ))}
        </div>
      )}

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
          { label: "✅ Stokta Var", filter: () => setInStockOnly(v => !v), active: inStockOnly },
          { label: "🏷 İndirimli", filter: () => setDiscountOnly(v => !v), active: discountOnly },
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

      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest self-center mr-1">Aktif:</span>
          {category && (
            <button onClick={() => setCategory("")}
              className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono border border-primary/30 text-primary/70 hover:border-primary/60 hover:text-primary transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              Kategori: {category} <X className="h-2.5 w-2.5" />
            </button>
          )}
          {selectedBrands.map(b => (
            <button key={b} onClick={() => toggleBrand(b)}
              className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono border border-blue-400/30 text-blue-400/70 hover:border-blue-400/60 hover:text-blue-400 transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              {b} <X className="h-2.5 w-2.5" />
            </button>
          ))}
          {minPrice > 0 && (
            <button onClick={() => setMinPrice(0)}
              className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono border border-amber-400/30 text-amber-400/70 hover:text-amber-400 transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              Min: {minPrice.toLocaleString("tr-TR")} ₺ <X className="h-2.5 w-2.5" />
            </button>
          )}
          {maxPrice < PRICE_MAX && (
            <button onClick={() => setMaxPrice(PRICE_MAX)}
              className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono border border-amber-400/30 text-amber-400/70 hover:text-amber-400 transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              Max: {maxPrice.toLocaleString("tr-TR")} ₺ <X className="h-2.5 w-2.5" />
            </button>
          )}
          {inStockOnly && (
            <button onClick={() => setInStockOnly(false)}
              className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono border border-emerald-400/30 text-emerald-400/70 hover:text-emerald-400 transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              Stokta Var <X className="h-2.5 w-2.5" />
            </button>
          )}
          {discountOnly && (
            <button onClick={() => setDiscountOnly(false)}
              className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono border border-secondary/30 text-secondary/70 hover:text-secondary transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              İndirimli <X className="h-2.5 w-2.5" />
            </button>
          )}
          {minRating > 0 && (
            <button onClick={() => setMinRating(0)}
              className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono border border-yellow-400/30 text-yellow-400/70 hover:text-yellow-400 transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              ★ {minRating}+ <X className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      )}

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
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// STOK & FİYAT</p>
                {[
                  { label: "Yalnızca Stokta Olanlar", active: inStockOnly, toggle: () => setInStockOnly(v => !v) },
                  { label: "Yalnızca İndirimli Ürünler", active: discountOnly, toggle: () => setDiscountOnly(v => !v) },
                ].map(({ label, active, toggle }) => (
                  <button key={label} onClick={toggle}
                    className="w-full flex items-center gap-2 px-2.5 py-2 text-[10px] font-bold transition-all border mb-1.5"
                    style={{
                      background: active ? "rgba(0,255,65,0.08)" : "transparent",
                      borderColor: active ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
                      color: active ? "#00ff41" : "rgba(255,255,255,0.4)",
                      clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                    }}>
                    <div className="w-3 h-3 border flex items-center justify-center shrink-0"
                      style={{ borderColor: active ? "#00ff41" : "rgba(255,255,255,0.2)", background: active ? "rgba(0,255,65,0.2)" : "transparent" }}>
                      {active && <div className="w-1.5 h-1.5 bg-primary" />}
                    </div>
                    {label}
                  </button>
                ))}
              </div>

              {/* Trending tags */}
              <div>
                <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-widest mb-2">/// TREND ARAMALAR</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {["RTX 4090", "Ryzen 9", "DDR5", "NVMe", "240Hz"].map(tag => (
                    <button key={tag} onClick={() => setSearch(tag)}
                      className="text-[8px] font-mono px-2 py-0.5 border border-white/8 text-white/30 hover:border-primary/40 hover:text-primary/70 transition-all"
                      style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                      {tag}
                    </button>
                  ))}
                </div>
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

      <div className="sticky top-16 z-20 mb-4 bg-background/95 backdrop-blur-sm py-2 -mx-4 px-4 border-y border-white/6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-[8px] font-mono text-white/25 uppercase tracking-widest">Varyasyon:</span>
          {[
            { key: "hierarchy", label: "1. Hiyerarşi" },
            { key: "interaction", label: "2. Etkileşim" },
            { key: "accessibility", label: "3. Erişilebilirlik" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setHeaderVariant(key as typeof headerVariant)}
              className="px-2 py-1 text-[9px] font-mono border transition-colors"
              style={{
                clipPath: clip(4),
                borderColor: headerVariant === key ? "rgba(0,255,65,0.45)" : "rgba(255,255,255,0.1)",
                color: headerVariant === key ? "#00ff41" : "rgba(255,255,255,0.35)",
                background: headerVariant === key ? "rgba(0,255,65,0.08)" : "transparent",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {headerVariant === "hierarchy" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr_0.8fr] gap-3">
            <div className="border border-white/8 bg-[#0a0a0a] p-4" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono text-primary/40 uppercase tracking-widest mb-2">/// ANA ODAK</div>
              <div className="text-sm font-black text-white mb-2">Arama ve kategori seçimi</div>
              <div className="flex flex-wrap gap-1.5">
                {["RTX 4090", "Ryzen 9", "DDR5", "Hazır PC"].map((q) => (
                  <button key={q} onClick={() => setSearch(q)} className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35 hover:text-primary hover:border-primary/30 transition-colors" style={{ clipPath: clip(4) }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="border border-white/8 bg-[#0a0a0a] p-4" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono text-secondary/50 uppercase tracking-widest mb-2">/// İKİNCİL</div>
              <div className="text-sm font-black text-white mb-2">Fiyat alarmı</div>
              <div className="flex gap-2">
                <input value={priceAlertEmail} onChange={(e) => setPriceAlertEmail(e.target.value)} placeholder="e-posta"
                  className="flex-1 px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/70 placeholder:text-white/20 outline-none" />
                <button onClick={savePriceAlert} className="px-3 py-2 text-[9px] font-black uppercase tracking-widest text-black bg-primary flex items-center gap-1">
                  <Bell className="h-3 w-3" /> Kaydet
                </button>
              </div>
            </div>
            <div className="border border-white/8 bg-[#0a0a0a] p-4" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono text-white/40 uppercase tracking-widest mb-2">/// DESTEK</div>
              <div className="flex gap-2 flex-wrap">
                <Link href="/wishlist"><span className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35">Favoriler</span></Link>
                <Link href="/compare"><span className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35">Karşılaştır</span></Link>
                <Link href="/order-tracking"><span className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35">Sipariş Takip</span></Link>
              </div>
            </div>
          </div>
        )}

        {headerVariant === "interaction" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="border border-white/8 bg-[#0a0a0a] p-3" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono text-primary/40 uppercase tracking-widest mb-1">/// HIZLI FİLTRE</div>
              <div className="flex flex-wrap gap-1.5">
                {["RTX 4090", "Ryzen 9", "DDR5", "Hazır PC"].map((q) => (
                  <button key={q} onClick={() => setSearch(q)} className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35 hover:text-primary hover:border-primary/30 transition-colors" style={{ clipPath: clip(4) }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="border border-white/8 bg-[#0a0a0a] p-3" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono text-secondary/50 uppercase tracking-widest mb-1">/// FİYAT ALARMI</div>
              <div className="flex gap-2">
                <input value={priceAlertEmail} onChange={(e) => setPriceAlertEmail(e.target.value)} placeholder="e-posta"
                  className="flex-1 px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/70 placeholder:text-white/20 outline-none" />
                <button onClick={savePriceAlert} className="px-3 py-2 text-[9px] font-black uppercase tracking-widest text-black bg-primary flex items-center gap-1">
                  <Bell className="h-3 w-3" /> Kaydet
                </button>
              </div>
            </div>
            <div className="border border-white/8 bg-[#0a0a0a] p-3" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono text-white/40 uppercase tracking-widest mb-1">/// HIZLI EYLEM</div>
              <div className="flex gap-2 flex-wrap">
                <Link href="/wishlist"><span className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35">Favoriler</span></Link>
                <Link href="/compare"><span className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35">Karşılaştır</span></Link>
                <Link href="/order-tracking"><span className="px-2 py-1 text-[9px] font-mono border border-white/8 text-white/35">Sipariş Takip</span></Link>
              </div>
            </div>
          </div>
        )}

        {headerVariant === "accessibility" && (
          <div className="grid grid-cols-1 gap-3">
            <div className="border border-white/8 bg-[#0a0a0a] p-4" style={{ clipPath: clip(8) }}>
              <div className="text-[9px] font-mono text-white/35 uppercase tracking-widest mb-2">/// ARAMA</div>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ürün, marka, model ara..."
                aria-label="Ürün ara"
                className="w-full px-4 py-3 text-sm bg-white/5 border border-white/15 text-white placeholder:text-white/30 outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="border border-white/8 bg-[#0a0a0a] p-4" style={{ clipPath: clip(8) }}>
                <div className="text-[9px] font-mono text-white/35 uppercase tracking-widest mb-2">/// FİYAT ALARMI</div>
                <div className="flex gap-2">
                  <input value={priceAlertEmail} onChange={(e) => setPriceAlertEmail(e.target.value)} placeholder="e-posta adresi"
                    className="flex-1 px-4 py-3 text-sm bg-white/5 border border-white/15 text-white placeholder:text-white/30 outline-none" />
                </div>
              </div>
              <div className="border border-white/8 bg-[#0a0a0a] p-4" style={{ clipPath: clip(8) }}>
                <div className="text-[9px] font-mono text-white/35 uppercase tracking-widest mb-2">/// KISAYOLLAR</div>
                <div className="flex gap-2 flex-wrap">
                  <Link href="/wishlist"><span className="px-3 py-2 text-[10px] font-mono border border-white/15 text-white/60">Favoriler</span></Link>
                  <Link href="/compare"><span className="px-3 py-2 text-[10px] font-mono border border-white/15 text-white/60">Karşılaştır</span></Link>
                </div>
              </div>
              <div className="border border-white/8 bg-[#0a0a0a] p-4" style={{ clipPath: clip(8) }}>
                <div className="text-[9px] font-mono text-white/35 uppercase tracking-widest mb-2">/// SİPARİŞ TAKİP</div>
                <Link href="/order-tracking">
                  <span className="inline-flex px-3 py-2 text-[10px] font-mono border border-white/15 text-white/60">Sipariş Durumu</span>
                </Link>
              </div>
            </div>
          </div>
        )}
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
                  {minPrice > 0 ? `${minPrice.toLocaleString("tr-TR")} ₺` : "0 ₺"} — {maxPrice < PRICE_MAX ? `${maxPrice.toLocaleString("tr-TR")} ₺` : "200K+ ₺"}
                  <button onClick={() => { setMinPrice(0); setMaxPrice(PRICE_MAX); }}><X className="h-2.5 w-2.5 ml-0.5" /></button>
                </div>
              )}
            </div>
          )}

          {/* Results summary bar + active filter chips */}
          {!isLoading && (
            <div className="mb-3 space-y-2">
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-mono text-white/30">
                    <span className="font-black text-white/50">{filtered.length}</span> ürün
                    {search && <span className="text-primary/50"> — "{search}"</span>}
                  </span>
                  {topBrand && !selectedBrands.length && (
                    <span className="text-[8px] font-mono text-white/15">
                      En çok: <span className="text-white/30">{topBrand}</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {filtered.length > 0 && (
                    <span className="text-[9px] font-mono text-white/20">
                      En düşük: <span className="text-primary/60 font-black">{Math.min(...filtered.map(p => p.price)).toLocaleString("tr-TR")} ₺</span>
                      {" · "}En yüksek: <span className="text-white/40 font-black">{Math.max(...filtered.map(p => p.price)).toLocaleString("tr-TR")} ₺</span>
                    </span>
                  )}
                  {filtered.length > 0 && (
                    <span className="text-[9px] font-mono text-white/15">
                      Ort: <span className="text-white/30 font-black">
                        {Math.round(filtered.reduce((s, p) => s + p.price, 0) / filtered.length).toLocaleString("tr-TR")} ₺
                      </span>
                    </span>
                  )}
                </div>
              </div>
              {/* Active filter chips */}
              {(search || selectedBrands.length > 0 || inStockOnly || discountOnly || minRating > 0 || minPrice > 0 || maxPrice < PRICE_MAX) && (
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Filtreler:</span>
                  {search && <span className="flex items-center gap-1 text-[8px] font-mono px-2 py-0.5 bg-primary/10 text-primary/70 border border-primary/25" style={{ clipPath: "polygon(0 0,calc(100%-3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100%-3px))" }}>{search} <button onClick={() => setSearch("")} className="hover:text-primary">✕</button></span>}
                  {selectedBrands.map(b => <span key={b} className="flex items-center gap-1 text-[8px] font-mono px-2 py-0.5 bg-blue-500/10 text-blue-400/70 border border-blue-500/25" style={{ clipPath: "polygon(0 0,calc(100%-3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100%-3px))" }}>{b} <button onClick={() => toggleBrand(b)} className="hover:text-blue-300">✕</button></span>)}
                  {inStockOnly && <span className="flex items-center gap-1 text-[8px] font-mono px-2 py-0.5 bg-green-500/10 text-green-400/70 border border-green-500/25" style={{ clipPath: "polygon(0 0,calc(100%-3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100%-3px))" }}>Stokta <button onClick={() => setInStockOnly(false)} className="hover:text-green-300">✕</button></span>}
                  {discountOnly && <span className="flex items-center gap-1 text-[8px] font-mono px-2 py-0.5 bg-amber-500/10 text-amber-400/70 border border-amber-500/25" style={{ clipPath: "polygon(0 0,calc(100%-3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100%-3px))" }}>İndirimli <button onClick={() => setDiscountOnly(false)} className="hover:text-amber-300">✕</button></span>}
                  {minRating > 0 && <span className="flex items-center gap-1 text-[8px] font-mono px-2 py-0.5 bg-yellow-500/10 text-yellow-400/70 border border-yellow-500/25" style={{ clipPath: "polygon(0 0,calc(100%-3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100%-3px))" }}>★{minRating}+ <button onClick={() => setMinRating(0)} className="hover:text-yellow-300">✕</button></span>}
                  <button onClick={() => { setSearch(""); setSelectedBrands([]); setInStockOnly(false); setDiscountOnly(false); setMinRating(0); setMinPrice(0); setMaxPrice(PRICE_MAX); }} className="text-[8px] font-mono text-white/20 hover:text-secondary/60 transition-colors ml-1">Tümünü Temizle</button>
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
                  <div className="flex items-center gap-2 text-[9px] font-mono text-white/20 uppercase tracking-widest">
                    <span className="font-black text-white/40">{visibleCount}</span>
                    <span>/ {filtered.length} ürün gösteriliyor</span>
                    <span className="text-primary/40">· {filtered.length - visibleCount} ürün daha</span>
                  </div>
                  <div className="w-48 h-1 bg-white/6 relative" style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                    <div className="absolute inset-y-0 left-0 bg-primary/50 transition-all"
                      style={{ width: `${(visibleCount / filtered.length) * 100}%` }} />
                  </div>
                  <div className="flex gap-2">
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
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setVisibleCount(filtered.length)}
                      className="flex items-center gap-2 px-4 py-3 font-mono font-black text-xs uppercase tracking-widest border border-white/10 text-white/30 hover:border-white/20 hover:text-white/50 transition-all"
                      style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}
                    >
                      Tümünü Göster
                    </motion.button>
                  </div>
                </div>
              )}
              {filtered.length > 0 && filtered.length <= visibleCount && visibleCount > 12 && (
                <div className="flex flex-col items-center gap-1.5 mt-6">
                  <p className="text-center text-[9px] font-mono text-white/15">
                    — Tüm {filtered.length} ürün gösteriliyor —
                  </p>
                  <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="text-[8px] font-mono text-primary/40 hover:text-primary transition-colors">
                    ↑ Başa Dön
                  </button>
                </div>
              )}
            </>
          ) : (
            /* List view */
            <div className="space-y-1.5">
              {/* List header */}
              <div className="grid grid-cols-12 gap-2 px-3 py-1.5 text-[7px] font-mono font-black text-white/20 uppercase tracking-widest border-b border-white/5">
                <div className="col-span-6">Ürün</div>
                <div className="col-span-2 text-center">Fiyat</div>
                <div className="col-span-2 text-center">Rating</div>
                <div className="col-span-2 text-center">Stok</div>
              </div>
              {filtered.slice(0, visibleCount).map((product, idx) => {
                const discount = product.originalPrice
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    className="grid grid-cols-12 gap-2 items-center p-3 border border-white/8 bg-[#0d0d0d] hover:border-primary/40 transition-colors group cursor-pointer"
                    style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}
                    onClick={() => window.location.href = `/products/${product.id}`}
                  >
                    {/* Product */}
                    <div className="col-span-6 flex items-center gap-3">
                      <div className="w-12 h-12 bg-black/50 flex items-center justify-center shrink-0 border border-white/5">
                        <img src={product.imageUrl} alt={product.name} className="max-w-full max-h-full object-contain p-1" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[8px] font-mono text-white/25 uppercase">{product.brand}</div>
                        <p className="text-xs font-bold text-white/75 group-hover:text-white transition-colors truncate"
                          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</p>
                        <div className="flex items-center gap-0.5 mt-0.5">
                          {Array(5).fill(0).map((_, i) => (
                            <Star key={i} className={`h-2 w-2 ${i < Math.round(product.rating) ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
                          ))}
                          <span className="text-[8px] text-white/20 ml-0.5">({product.reviewCount})</span>
                        </div>
                      </div>
                    </div>
                    {/* Price */}
                    <div className="col-span-2 text-center">
                      {discount > 0 && <div className="text-[8px] font-black text-secondary">%{discount}</div>}
                      <div className="font-mono font-black text-sm" style={{ color: "#00ff41" }}>
                        {product.price.toLocaleString("tr-TR")} ₺
                      </div>
                      {product.originalPrice && <div className="text-[8px] text-white/20 line-through">{product.originalPrice.toLocaleString("tr-TR")} ₺</div>}
                    </div>
                    {/* Rating */}
                    <div className="col-span-2 text-center">
                      <span className="text-[10px] font-black text-amber-400">★ {product.rating.toFixed(1)}</span>
                    </div>
                    {/* Stock */}
                    <div className="col-span-2 text-center">
                      <span className={`text-[8px] font-black px-1.5 py-0.5 ${product.stock === 0 ? "bg-red-500/15 text-red-400" : product.stock < 5 ? "bg-amber-500/15 text-amber-400" : "bg-primary/10 text-primary/70"}`}
                        style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                        {product.stock === 0 ? "Tükendi" : product.stock < 5 ? `Son ${product.stock}` : "Stokta"}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Recently Viewed Strip ── */}
      {recentlyViewed.length > 0 && !search && !category && (
        <RecentlyViewedStrip ids={recentlyViewed} products={filtered} />
      )}

      {/* Compare tray */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4"
          >
            <div className="flex items-center gap-3 p-3 border border-primary/30 bg-[#0a0a0a]/95 backdrop-blur-sm"
              style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
              <Scale className="h-4 w-4 text-primary shrink-0" />
              <div className="flex-1 flex items-center gap-2">
                {compareIds.map(id => {
                  const p = filtered.find(x => x.id === id);
                  return p ? (
                    <div key={id} className="flex items-center gap-1.5 px-2 py-1 bg-white/5 border border-white/10"
                      style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                      <span className="text-[9px] font-mono text-white/60 truncate max-w-[100px]">{p.name}</span>
                      <button onClick={() => toggleCompare(id)} className="text-white/20 hover:text-red-400 transition-colors"><X className="h-2.5 w-2.5" /></button>
                    </div>
                  ) : null;
                })}
                {compareIds.length < 3 && (
                  <div className="px-2 py-1 border border-dashed border-white/15 text-[8px] font-mono text-white/20"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    + ürün ekle
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-mono text-white/25">{compareIds.length}/3</span>
                {compareIds.length >= 2 && (
                  <button className="px-3 py-1.5 text-[9px] font-black font-mono uppercase bg-primary/90 text-black hover:bg-primary transition-colors"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    Karşılaştır
                  </button>
                )}
                <button onClick={() => setCompareIds([])} className="p-1 text-white/20 hover:text-red-400 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
