import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, TrendingUp, Clock, Zap } from "lucide-react";
import { Link, useLocation } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const TRENDING = ["RTX 4090", "Ryzen 9 9950X", "DDR5 RAM", "Samsung 990 Pro", "ASUS ROG"];
const RECENT_KEY = "tekden_search_history";

interface Props {
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  onSearch?: (q: string) => void;
}

export function SearchBar({ placeholder = "Ürün, marka, model ara...", className = "", autoFocus = false, onSearch }: Props) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]")); } catch {}
  }, []);

  function doSearch(q: string) {
    if (!q.trim()) return;
    const updated = [q, ...recent.filter(r => r !== q)].slice(0, 5);
    setRecent(updated);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    setFocused(false);
    inputRef.current?.blur();
    if (onSearch) onSearch(q);
    else navigate(`${BASE}/products?search=${encodeURIComponent(q)}`);
  }

  function clearRecent() {
    setRecent([]);
    localStorage.removeItem(RECENT_KEY);
  }

  const showDropdown = focused && (query.length === 0 || query.length >= 1);

  return (
    <div className={`relative ${className}`}>
      <div className="relative flex items-center gap-2 bg-white/4 border border-white/10 px-3 py-2 focus-within:border-primary/40 transition-all"
        style={{ clipPath: clip(6) }}>
        <Search className="h-3.5 w-3.5 text-white/25 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          onKeyDown={e => e.key === "Enter" && doSearch(query)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="flex-1 bg-transparent text-xs text-white/70 placeholder:text-white/20 outline-none font-mono"
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-white/20 hover:text-white/50 transition-colors">
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute top-full left-0 right-0 mt-1 border border-white/10 bg-[#0d0d0d] z-50 overflow-hidden"
            style={{ clipPath: clip(10), boxShadow: "0 20px 60px rgba(0,0,0,0.9)" }}>

            {query.length > 0 ? (
              <button onClick={() => doSearch(query)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary/5 transition-colors text-left">
                <Search className="h-3 w-3 text-primary/40 shrink-0" />
                <span className="text-[10px] font-mono text-white/60">
                  "<span className="text-primary/80">{query}</span>" ara
                </span>
                <Zap className="h-3 w-3 text-primary/30 ml-auto" />
              </button>
            ) : null}

            {recent.length > 0 && query.length === 0 && (
              <div className="px-4 pt-2 pb-1 flex items-center justify-between">
                <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest flex items-center gap-1">
                  <Clock className="h-2 w-2" /> Son Aramalar
                </span>
                <button onClick={clearRecent} className="text-[7px] font-mono text-white/10 hover:text-secondary transition-colors">temizle</button>
              </div>
            )}
            {recent.length > 0 && query.length === 0 && recent.map(r => (
              <button key={r} onClick={() => doSearch(r)}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-white/3 transition-colors text-left">
                <Clock className="h-2.5 w-2.5 text-white/15 shrink-0" />
                <span className="text-[9px] font-mono text-white/35">{r}</span>
              </button>
            ))}

            {query.length === 0 && (
              <>
                <div className="px-4 pt-2 pb-1">
                  <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest flex items-center gap-1">
                    <TrendingUp className="h-2 w-2" /> Trend Aramalar
                  </span>
                </div>
                {TRENDING.map(t => (
                  <button key={t} onClick={() => doSearch(t)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-primary/4 transition-colors text-left">
                    <TrendingUp className="h-2.5 w-2.5 text-primary/25 shrink-0" />
                    <span className="text-[9px] font-mono text-white/30">{t}</span>
                  </button>
                ))}
              </>
            )}

            <div className="border-t border-white/5 px-4 py-2">
              <Link href={`${BASE}/products${query ? `?search=${encodeURIComponent(query)}` : ""}`}>
                <span className="text-[8px] font-mono text-white/15 hover:text-primary/60 transition-colors cursor-pointer">
                  {query ? `"${query}" için gelişmiş arama →` : "Tüm ürünleri gör →"}
                </span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
