import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Zap, TrendingUp, Clock, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface SearchResult {
  id: number;
  name: string;
  category: string;
  price: number;
  emoji: string;
  href: string;
}

const MOCK_RESULTS: SearchResult[] = [
  { id: 1, name: "RTX 4090 ASUS ROG STRIX 24GB", category: "Ekran Kartı", price: 49999, emoji: "🎮", href: "/products/1" },
  { id: 2, name: "Razer DeathAdder V3 Pro Kablosuz", category: "Mouse", price: 3299, emoji: "🖱️", href: "/products/2" },
  { id: 3, name: "Samsung 990 Pro 2TB NVMe SSD", category: "SSD", price: 4299, emoji: "💾", href: "/products/3" },
  { id: 4, name: "Logitech G Pro X 2 Kulaklık", category: "Kulaklık", price: 5999, emoji: "🎧", href: "/products/4" },
  { id: 5, name: "Corsair K100 RGB Klavye", category: "Klavye", price: 4799, emoji: "⌨️", href: "/products/5" },
];

const TRENDING = ["RTX 4090", "RX 7900 XTX", "DDR5 RAM", "NVMe SSD", "Gaming Mouse"];
const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberSearchResults() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [focused, setFocused] = useState(false);
  const [history] = useState(["RTX 4080", "Gaming kulaklık"]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const filtered = MOCK_RESULTS.filter(r =>
      r.name.toLowerCase().includes(query.toLowerCase()) ||
      r.category.toLowerCase().includes(query.toLowerCase())
    );
    setResults(filtered);
  }, [query]);

  const open = focused && (query.length > 0 || true);

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <div className={`flex items-center gap-2 border px-3 py-2 transition-all ${focused ? "border-primary/40" : "border-white/8"}`}
        style={{ clipPath: clip(8), background: "#080808" }}>
        <Search className="h-4 w-4 text-white/25 shrink-0" />
        <input ref={inputRef}
          value={query} onChange={e => setQuery(e.target.value)}
          onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Ürün, marka veya kategori ara..."
          className="flex-1 bg-transparent text-[11px] font-mono text-white/70 placeholder:text-white/15 outline-none" />
        {query && (
          <button onClick={() => setQuery("")} className="text-white/20 hover:text-white/50 transition-colors text-xs">✕</button>
        )}
        {focused && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-[7px] font-mono text-primary/40 border border-primary/20 px-1 py-0.5 shrink-0">
            ⏎
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            className="absolute top-full mt-1.5 inset-x-0 border border-white/10 bg-[#070707] z-50 overflow-hidden shadow-2xl"
            style={{ clipPath: clip(10) }}>

            <div className="h-0.5 bg-primary/30" />

            {/* No query: show trending + history */}
            {!query && (
              <div className="p-3 space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <TrendingUp className="h-2.5 w-2.5 text-primary" />
                    <span className="text-[7px] font-mono text-white/20 uppercase tracking-widest">Trend Aramalar</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TRENDING.map(t => (
                      <button key={t} onClick={() => setQuery(t)}
                        className="flex items-center gap-1 px-2 py-1 border border-white/8 hover:border-primary/30 bg-white/3 hover:bg-primary/8 transition-all text-[8px] font-mono text-white/40 hover:text-primary"
                        style={{ clipPath: clip(4) }}>
                        <Zap className="h-2 w-2" /> {t}
                      </button>
                    ))}
                  </div>
                </div>
                {history.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Clock className="h-2.5 w-2.5 text-white/20" />
                      <span className="text-[7px] font-mono text-white/20 uppercase tracking-widest">Son Aramalar</span>
                    </div>
                    <div className="space-y-0.5">
                      {history.map(h => (
                        <button key={h} onClick={() => setQuery(h)}
                          className="flex items-center gap-2 w-full px-2 py-1.5 text-[8px] font-mono text-white/30 hover:text-white/60 hover:bg-white/3 transition-all rounded">
                          <Clock className="h-2.5 w-2.5" /> {h}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Results */}
            {query && results.length > 0 && (
              <div className="divide-y divide-white/4 max-h-64 overflow-y-auto">
                {results.map((result, i) => (
                  <Link key={result.id} href={result.href}>
                    <motion.div initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/3 cursor-pointer transition-colors">
                      <span className="text-xl shrink-0">{result.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[9px] font-bold text-white/70 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{result.name}</div>
                        <div className="text-[7px] font-mono text-white/25">{result.category}</div>
                      </div>
                      <div className="text-[9px] font-black text-primary shrink-0" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                        {result.price.toLocaleString("tr-TR")} ₺
                      </div>
                      <ArrowRight className="h-3 w-3 text-white/15 shrink-0" />
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}

            {query && results.length === 0 && (
              <div className="py-8 text-center">
                <div className="text-[8px] font-mono text-white/20">"{query}" için sonuç bulunamadı</div>
                <div className="text-[7px] font-mono text-white/10 mt-1">Farklı bir kelime deneyin</div>
              </div>
            )}

            {query && (
              <div className="border-t border-white/5 px-3 py-2">
                <Link href={`/search?q=${encodeURIComponent(query)}`}>
                  <div className="flex items-center gap-1.5 text-[7px] font-mono text-primary/60 hover:text-primary transition-colors cursor-pointer">
                    <Search className="h-2.5 w-2.5" />
                    "{query}" için tüm sonuçları gör →
                  </div>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
