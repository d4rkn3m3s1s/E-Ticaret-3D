import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search as SearchIcon, X, SlidersHorizontal, ArrowUpDown, Star, ShoppingCart, Loader2, TrendingUp, History, Filter } from "lucide-react";
import { useListProducts, useListCategories, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/cart-session";
import { useToast } from "@/hooks/use-toast";
import { ProductCard } from "@/components/ProductCard";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");

const SORT_OPTIONS = [
  { value: "relevance", label: "Alaka Düzeyi" },
  { value: "price_asc", label: "Fiyat: Düşük → Yüksek" },
  { value: "price_desc", label: "Fiyat: Yüksek → Düşük" },
  { value: "rating_desc", label: "En Yüksek Puan" },
  { value: "newest", label: "En Yeni" },
  { value: "popular", label: "En Popüler" },
];

const POPULAR_SEARCHES = [
  "RTX 4090", "Ryzen 9 7950X", "DDR5 RAM", "NVMe SSD", "Gaming monitör",
  "Mekanik klavye", "Gaming mouse", "Hazır sistem", "RTX 4070", "i9-14900K",
];

const RECENT_KEY = "tg_recent_searches";
function getRecent(): string[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"); } catch { return []; }
}
function addRecent(q: string) {
  const prev = getRecent().filter(r => r !== q);
  localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 8)));
}

export function Search() {
  const searchStr = useSearch();
  const urlParams = new URLSearchParams(searchStr);
  const initialQ = urlParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQ);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQ);
  const [sortBy, setSortBy] = useState("relevance");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [recent, setRecent] = useState<string[]>(getRecent());
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const { data: categories } = useListCategories();
  const catList = Array.isArray(categories) ? categories : (categories as any)?.categories ?? [];

  const { data: rawProducts, isLoading } = useListProducts(
    { search: debouncedQuery || undefined, category: selectedCategory || undefined, limit: 60 } as any,
    { query: { enabled: true } as any }
  );
  const allProducts: any[] = Array.isArray(rawProducts) ? rawProducts : (rawProducts as any)?.products ?? [];

  // Client-side filtering + sorting
  const filtered = allProducts
    .filter(p => {
      if (priceMin && p.price < Number(priceMin)) return false;
      if (priceMax && p.price > Number(priceMax)) return false;
      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (minRating > 0 && (p.rating ?? 0) < minRating) return false;
      if (inStockOnly && (p.stock ?? 0) === 0) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "rating_desc") return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === "newest") return (b.id ?? 0) - (a.id ?? 0);
      if (sortBy === "popular") return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
      return 0;
    });

  const brands = [...new Set(allProducts.map(p => p.brand))].sort();

  const handleSearch = (q: string) => {
    setQuery(q);
    if (q.trim()) {
      addRecent(q.trim());
      setRecent(getRecent());
    }
    setFocused(false);
  };

  const handleAddToCart = (productId: number, name: string) => {
    const sessionId = getSessionId();
    addToCart.mutate(
      { data: { sessionId, productId, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: name });
        },
      }
    );
  };

  const hasQuery = debouncedQuery.trim().length > 0;
  const activeFilters = [
    selectedCategory && "Kategori",
    selectedBrand && "Marka",
    priceMin && "Min Fiyat",
    priceMax && "Max Fiyat",
    minRating > 0 && "Puan",
    inStockOnly && "Stokta Var",
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#050505] pt-6 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">

        {/* Search Header */}
        <div className="mb-8">
          <div className="text-[9px] font-mono text-primary/40 uppercase tracking-[0.3em] mb-2">/// ARAMA</div>
          <h1 className="font-black text-3xl tracking-wider mb-4" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            {hasQuery ? (
              <>
                <span className="text-white/40">Aranan: </span>
                <span className="text-primary">"{debouncedQuery}"</span>
              </>
            ) : "ÜRÜN ARA"}
          </h1>

          {/* Search box */}
          <div className="relative max-w-2xl">
            <div className="flex items-center gap-2 bg-[#0d0d0d] border border-white/15 focus-within:border-primary/50 transition-colors"
              style={{ clipPath: clip(10) }}>
              <SearchIcon className="h-4 w-4 text-white/30 ml-4 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 200)}
                onKeyDown={e => e.key === "Enter" && handleSearch(query)}
                placeholder="GPU, CPU, RAM, klavye, monitör ara..."
                className="flex-1 px-2 py-4 text-sm font-mono bg-transparent text-white outline-none placeholder:text-white/20"
                autoFocus
              />
              {query && (
                <button onClick={() => { setQuery(""); setDebouncedQuery(""); inputRef.current?.focus(); }}
                  className="p-2 text-white/30 hover:text-white transition-colors mr-1">
                  <X className="h-4 w-4" />
                </button>
              )}
              <button onClick={() => handleSearch(query)}
                className="mr-1 px-4 py-2 text-[10px] font-black uppercase tracking-widest shrink-0 transition-all hover:brightness-110"
                style={{ clipPath: clip(6), background: "rgba(0,255,65,0.2)", border: "1px solid rgba(0,255,65,0.4)", color: "#00ff41" }}>
                Ara
              </button>
            </div>

            {/* Suggestions dropdown */}
            <AnimatePresence>
              {focused && !query && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 z-50 mt-1 border border-white/10 bg-[#0d0d0d] overflow-hidden"
                  style={{ clipPath: clip(10) }}
                >
                  {recent.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 px-4 py-2 border-b border-white/6">
                        <History className="h-3 w-3 text-white/25" />
                        <span className="text-[8px] font-mono text-white/25 uppercase tracking-widest">Son Aramalar</span>
                        <button onClick={() => { localStorage.removeItem(RECENT_KEY); setRecent([]); }}
                          className="ml-auto text-[8px] text-white/20 hover:text-white/50 font-mono">Temizle</button>
                      </div>
                      {recent.map(r => (
                        <button key={r} onClick={() => { setQuery(r); handleSearch(r); }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[11px] font-mono text-white/50 hover:text-white hover:bg-white/3 transition-all">
                          <History className="h-3 w-3 text-white/20 shrink-0" />
                          {r}
                        </button>
                      ))}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2 px-4 py-2 border-b border-white/6">
                      <TrendingUp className="h-3 w-3 text-primary/50" />
                      <span className="text-[8px] font-mono text-white/25 uppercase tracking-widest">Popüler Aramalar</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 p-3">
                      {POPULAR_SEARCHES.map(s => (
                        <button key={s} onClick={() => { setQuery(s); handleSearch(s); }}
                          className="px-2.5 py-1 text-[10px] font-mono border border-white/8 text-white/40 hover:border-primary/30 hover:text-primary/80 transition-all"
                          style={{ clipPath: clip(4) }}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Popular chips (when no query) */}
          {!hasQuery && (
            <div className="flex flex-wrap gap-2 mt-4">
              {POPULAR_SEARCHES.slice(0, 6).map(s => (
                <button key={s} onClick={() => handleSearch(s)}
                  className="px-3 py-1.5 text-[10px] font-mono border border-white/8 text-white/35 hover:border-primary/30 hover:text-primary/80 transition-all"
                  style={{ clipPath: clip(5) }}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results area */}
        {hasQuery && (
          <div className="flex gap-6">
            {/* Filters sidebar */}
            <div className={`${showFilters ? "w-56 shrink-0" : "hidden"} lg:block lg:w-52 lg:shrink-0 space-y-4`}>
              <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">FİLTRELER</div>

              {/* Categories */}
              <div className="border border-white/6 p-3 space-y-1" style={{ clipPath: clip(8) }}>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-2">Kategori</div>
                <button onClick={() => setSelectedCategory("")}
                  className={`w-full text-left text-[10px] font-mono px-2 py-1 transition-colors ${!selectedCategory ? "text-primary" : "text-white/40 hover:text-white/70"}`}>
                  Tümü
                </button>
                {catList.map((c: any) => (
                  <button key={c.id} onClick={() => setSelectedCategory(c.slug)}
                    className={`w-full text-left text-[10px] font-mono px-2 py-1 transition-colors truncate ${selectedCategory === c.slug ? "text-primary" : "text-white/40 hover:text-white/70"}`}>
                    {c.name}
                  </button>
                ))}
              </div>

              {/* Price Range */}
              <div className="border border-white/6 p-3 space-y-2" style={{ clipPath: clip(8) }}>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-2">Fiyat Aralığı (₺)</div>
                <input type="number" placeholder="Min" value={priceMin} onChange={e => setPriceMin(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[10px] font-mono bg-[#0a0a0a] border border-white/8 text-white/70 outline-none focus:border-primary/30"
                  style={{ clipPath: clip(4) }} />
                <input type="number" placeholder="Max" value={priceMax} onChange={e => setPriceMax(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[10px] font-mono bg-[#0a0a0a] border border-white/8 text-white/70 outline-none focus:border-primary/30"
                  style={{ clipPath: clip(4) }} />
              </div>

              {/* Brands */}
              {brands.length > 0 && (
                <div className="border border-white/6 p-3" style={{ clipPath: clip(8) }}>
                  <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-2">Marka</div>
                  <div className="max-h-44 overflow-y-auto space-y-0.5">
                    <button onClick={() => setSelectedBrand("")}
                      className={`w-full text-left text-[10px] font-mono px-2 py-1 transition-colors ${!selectedBrand ? "text-primary" : "text-white/40 hover:text-white/70"}`}>
                      Tümü
                    </button>
                    {brands.map(b => (
                      <button key={b} onClick={() => setSelectedBrand(b)}
                        className={`w-full text-left text-[10px] font-mono px-2 py-1 transition-colors truncate ${selectedBrand === b ? "text-primary" : "text-white/40 hover:text-white/70"}`}>
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Rating */}
              <div className="border border-white/6 p-3" style={{ clipPath: clip(8) }}>
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-2">Min Puan</div>
                <div className="flex gap-1">
                  {[0, 3, 4, 4.5].map(r => (
                    <button key={r} onClick={() => setMinRating(r)}
                      className="flex items-center gap-0.5 px-2 py-1 text-[9px] font-mono transition-all"
                      style={{ clipPath: clip(3), background: minRating === r ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${minRating === r ? "rgba(245,158,11,0.4)" : "rgba(255,255,255,0.08)"}`, color: minRating === r ? "#f59e0b" : "rgba(255,255,255,0.3)" }}>
                      {r === 0 ? "Tümü" : <><Star className="h-2.5 w-2.5 fill-current" />{r}+</>}
                    </button>
                  ))}
                </div>
              </div>

              {/* In-Stock Only */}
              <div className="border border-white/6 p-3" style={{ clipPath: clip(8) }}>
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <div
                    onClick={() => setInStockOnly(v => !v)}
                    className="relative w-8 h-4 transition-colors duration-200 cursor-pointer shrink-0"
                    style={{
                      background: inStockOnly ? "rgba(0,255,65,0.25)" : "rgba(255,255,255,0.06)",
                      border: `1px solid ${inStockOnly ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.1)"}`,
                      clipPath: clip(4),
                    }}
                  >
                    <div
                      className="absolute top-0.5 h-3 w-3 transition-all duration-200"
                      style={{
                        left: inStockOnly ? "calc(100% - 14px)" : "2px",
                        background: inStockOnly ? "#00ff41" : "rgba(255,255,255,0.2)",
                        clipPath: clip(2),
                        boxShadow: inStockOnly ? "0 0 4px rgba(0,255,65,0.6)" : "none",
                      }}
                    />
                  </div>
                  <span
                    className="text-[10px] font-mono transition-colors"
                    style={{ color: inStockOnly ? "rgba(0,255,65,0.8)" : "rgba(255,255,255,0.35)" }}
                    onClick={() => setInStockOnly(v => !v)}
                  >
                    Sadece Stokta Var
                  </span>
                </label>
              </div>

              {/* Clear filters */}
              {activeFilters > 0 && (
                <button
                  onClick={() => { setSelectedCategory(""); setSelectedBrand(""); setPriceMin(""); setPriceMax(""); setMinRating(0); setInStockOnly(false); }}
                  className="w-full py-2 text-[9px] font-mono text-red-400/60 hover:text-red-400 border border-red-400/20 hover:border-red-400/40 transition-all"
                  style={{ clipPath: clip(5) }}>
                  <X className="h-3 w-3 inline mr-1" />Filtreleri Temizle ({activeFilters})
                </button>
              )}
            </div>

            {/* Main results */}
            <div className="flex-1 min-w-0">
              {/* Sort + filter bar */}
              <div className="flex items-center justify-between mb-4 gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowFilters(v => !v)}
                    className="lg:hidden flex items-center gap-1.5 px-3 py-2 text-[9px] font-mono border transition-all"
                    style={{ clipPath: clip(5), borderColor: showFilters ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.1)", background: showFilters ? "rgba(0,255,65,0.1)" : "transparent", color: showFilters ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                    <Filter className="h-3 w-3" />
                    Filtreler {activeFilters > 0 && `(${activeFilters})`}
                  </button>
                  <span className="text-[10px] font-mono text-white/30">
                    {isLoading ? "Aranıyor..." : `${filtered.length} sonuç`}
                  </span>
                </div>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="px-3 py-2 text-[10px] font-mono bg-[#0d0d0d] border border-white/10 text-white/60 outline-none focus:border-primary/30 transition-colors"
                  style={{ clipPath: clip(6) }}
                >
                  {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>

              {/* Active filter tags */}
              {activeFilters > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {selectedCategory && (
                    <button onClick={() => setSelectedCategory("")}
                      className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono bg-primary/10 border border-primary/25 text-primary"
                      style={{ clipPath: clip(3) }}>
                      {catList.find((c: any) => c.slug === selectedCategory)?.name}
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {selectedBrand && (
                    <button onClick={() => setSelectedBrand("")}
                      className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono bg-blue-500/10 border border-blue-500/25 text-blue-400"
                      style={{ clipPath: clip(3) }}>
                      {selectedBrand}<X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {priceMin && (
                    <button onClick={() => setPriceMin("")}
                      className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono bg-amber-500/10 border border-amber-500/25 text-amber-400"
                      style={{ clipPath: clip(3) }}>
                      Min {fmt(Number(priceMin))} ₺<X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {priceMax && (
                    <button onClick={() => setPriceMax("")}
                      className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono bg-amber-500/10 border border-amber-500/25 text-amber-400"
                      style={{ clipPath: clip(3) }}>
                      Max {fmt(Number(priceMax))} ₺<X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {minRating > 0 && (
                    <button onClick={() => setMinRating(0)}
                      className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono bg-yellow-500/10 border border-yellow-500/25 text-yellow-400"
                      style={{ clipPath: clip(3) }}>
                      <Star className="h-2.5 w-2.5 fill-current" />{minRating}+<X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {inStockOnly && (
                    <button onClick={() => setInStockOnly(false)}
                      className="flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono bg-primary/10 border border-primary/25 text-primary"
                      style={{ clipPath: clip(3) }}>
                      Stokta Var<X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              )}

              {/* Search Result Stats */}
              {!isLoading && filtered.length > 0 && (
                <div className="flex flex-wrap items-center gap-4 py-2.5 mb-4 border-b border-white/5">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono">
                    <span className="text-white/20">Toplam:</span>
                    <span className="font-black text-white/50">{filtered.length} ürün</span>
                  </div>
                  {filtered.length > 1 && (
                    <>
                      <div className="w-px h-3 bg-white/10" />
                      <div className="flex items-center gap-1.5 text-[9px] font-mono">
                        <span className="text-white/20">En düşük:</span>
                        <span className="font-black text-primary/70">{Math.min(...filtered.map((p: any) => p.price)).toLocaleString("tr-TR")} ₺</span>
                      </div>
                      <div className="w-px h-3 bg-white/10" />
                      <div className="flex items-center gap-1.5 text-[9px] font-mono">
                        <span className="text-white/20">En yüksek:</span>
                        <span className="font-black text-amber-400/70">{Math.max(...filtered.map((p: any) => p.price)).toLocaleString("tr-TR")} ₺</span>
                      </div>
                      <div className="w-px h-3 bg-white/10" />
                      <div className="flex items-center gap-1.5 text-[9px] font-mono">
                        <span className="text-white/20">Ort. fiyat:</span>
                        <span className="font-black text-blue-400/70">{Math.round(filtered.reduce((a: number, p: any) => a + p.price, 0) / filtered.length).toLocaleString("tr-TR")} ₺</span>
                      </div>
                      <div className="w-px h-3 bg-white/10" />
                      <div className="flex items-center gap-1.5 text-[9px] font-mono">
                        <span className="text-white/20">Marka:</span>
                        <span className="font-black text-purple-400/70">{new Set(filtered.map((p: any) => p.brand)).size} farklı</span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {isLoading ? (
                <div className="flex items-center justify-center py-20 gap-3">
                  <Loader2 className="h-6 w-6 text-primary animate-spin" />
                  <span className="text-[11px] font-mono text-white/30">Aranıyor...</span>
                </div>
              ) : filtered.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-center py-20 space-y-4">
                  <SearchIcon className="h-12 w-12 mx-auto text-white/10" />
                  <div className="text-white/30 font-mono">
                    <div className="text-base font-black text-white/20 mb-1">"{debouncedQuery}" için sonuç bulunamadı</div>
                    <div className="text-[10px]">Farklı kelimeler deneyin veya filtreleri kaldırın</div>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 mt-4">
                    {POPULAR_SEARCHES.slice(0, 5).map(s => (
                      <button key={s} onClick={() => { setQuery(s); setDebouncedQuery(s); }}
                        className="px-3 py-1.5 text-[9px] font-mono border border-white/8 text-white/30 hover:border-primary/30 hover:text-primary/80 transition-all"
                        style={{ clipPath: clip(4) }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filtered.map((product, i) => (
                    <motion.div key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.25 }}>
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Empty state — no query */}
        {!hasQuery && (
          <div className="space-y-8">
            {/* Categories quick nav */}
            <div>
              <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-4">/// KATEGORİLER</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {catList.map((c: any) => (
                  <button key={c.id} onClick={() => { setSelectedCategory(c.slug); setQuery(c.name); setDebouncedQuery(c.name); }}
                    className="p-3 border border-white/6 hover:border-primary/30 bg-[#0d0d0d] hover:bg-primary/5 text-[10px] font-mono text-white/40 hover:text-primary transition-all text-left"
                    style={{ clipPath: clip(6) }}>
                    {c.icon && <span className="text-lg block mb-1">{c.icon}</span>}
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Trending Searches Leaderboard */}
            <div>
              <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-4">/// BU HAFTA TREND ARAMALAR</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { term: "RTX 4090", count: 2847, change: "+14%", color: "#00ff41", hot: true },
                  { term: "Ryzen 9 7950X3D", count: 1923, change: "+22%", color: "#00aaff", hot: true },
                  { term: "DDR5 32GB Kit", count: 1654, change: "+8%", color: "#f59e0b", hot: false },
                  { term: "NVMe Gen5 2TB", count: 1341, change: "+31%", color: "#a78bfa", hot: true },
                  { term: "Gaming monitör 144Hz", count: 1102, change: "+5%", color: "#ec4899", hot: false },
                  { term: "Mekanik klavye", count: 987, change: "-3%", color: "#06b6d4", hot: false },
                  { term: "RTX 4070 Ti Super", count: 876, change: "+19%", color: "#00ff41", hot: false },
                  { term: "Hazır gaming sistem", count: 743, change: "+41%", color: "#ef4444", hot: true },
                ].map(({ term, count, change, color, hot }, i) => (
                  <motion.button
                    key={term}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => { setQuery(term); handleSearch(term); }}
                    className="flex items-center gap-3 p-3 border border-white/6 bg-[#0d0d0d] hover:border-white/15 hover:bg-white/2 transition-all text-left group"
                    style={{ clipPath: clip(6) }}
                  >
                    <div className="w-5 shrink-0 text-center font-mono font-black text-xs" style={{ color: i < 3 ? color : "rgba(255,255,255,0.2)" }}>
                      {i + 1}
                    </div>
                    <TrendingUp className="h-3 w-3 shrink-0" style={{ color }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-mono text-white/60 group-hover:text-white/90 transition-colors truncate">{term}</div>
                      <div className="text-[8px] font-mono text-white/20 mt-0.5">{count.toLocaleString("tr-TR")} arama</div>
                    </div>
                    {hot && (
                      <div className="shrink-0 px-1.5 py-0.5 text-[7px] font-black text-orange-400 border border-orange-400/30 bg-orange-400/8" style={{ clipPath: clip(3) }}>
                        HOT
                      </div>
                    )}
                    <div className="shrink-0 text-[9px] font-mono font-black" style={{ color: change.startsWith("+") ? "#00ff41" : "#ef4444" }}>
                      {change}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
