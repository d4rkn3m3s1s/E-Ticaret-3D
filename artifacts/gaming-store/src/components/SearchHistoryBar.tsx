import { useState, useEffect } from "react";
import { Clock, X, TrendingUp, Hash } from "lucide-react";
import { Link } from "wouter";

const TRENDING = [
  "RTX 4090", "Ryzen 9 7950X3D", "DDR5 RAM", "ASUS ROG Monitor", "Gaming Klavye",
  "AIO Soğutma 360mm", "Samsung 990 Pro", "Corsair PSU 1000W",
];

const STORAGE_KEY = "tg_search_history";

export function getSearchHistory(): string[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]").slice(0, 8); } catch { return []; }
}

export function addSearchHistory(q: string) {
  if (!q.trim()) return;
  const hist = getSearchHistory().filter(x => x.toLowerCase() !== q.toLowerCase());
  hist.unshift(q);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(hist.slice(0, 8)));
}

export function clearSearchHistory() {
  localStorage.removeItem(STORAGE_KEY);
}

interface Props {
  onSelect: (q: string) => void;
}

export function SearchHistoryBar({ onSelect }: Props) {
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => { setHistory(getSearchHistory()); }, []);

  const removeOne = (q: string) => {
    const updated = history.filter(x => x !== q);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <div className="space-y-4 p-4">
      {history.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[8px] font-mono text-white/20 uppercase tracking-wider">
              <Clock className="h-2.5 w-2.5" /> Son Aramalar
            </div>
            <button onClick={() => { clearSearchHistory(); setHistory([]); }}
              className="text-[7px] font-mono text-white/15 hover:text-white/40 transition-colors uppercase tracking-wider">
              Temizle
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {history.map(q => (
              <div key={q} className="flex items-center gap-1 group">
                <button onClick={() => onSelect(q)}
                  className="flex items-center gap-1 px-2.5 py-1 border border-white/8 hover:border-primary/30 hover:bg-primary/5 text-[9px] font-mono text-white/40 hover:text-primary transition-all"
                  style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  <Hash className="h-2 w-2" /> {q}
                </button>
                <button onClick={() => removeOne(q)} className="opacity-0 group-hover:opacity-100 text-white/15 hover:text-white/40 transition-all -ml-1">
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center gap-1.5 mb-2 text-[8px] font-mono text-white/20 uppercase tracking-wider">
          <TrendingUp className="h-2.5 w-2.5" /> Trend Aramalar
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TRENDING.map((q, i) => (
            <Link key={q} href={`/search?q=${encodeURIComponent(q)}`}>
              <button onClick={() => onSelect(q)}
                className="flex items-center gap-1 px-2.5 py-1 border border-white/5 hover:border-primary/20 hover:bg-primary/4 text-[9px] font-mono text-white/25 hover:text-primary/60 transition-all"
                style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                <span className="text-primary/30 font-black text-[7px]">#{i + 1}</span> {q}
              </button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
