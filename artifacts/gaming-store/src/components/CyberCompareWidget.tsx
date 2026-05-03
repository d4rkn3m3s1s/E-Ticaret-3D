import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitCompare, Plus, X, Trophy, Minus } from "lucide-react";

interface Product {
  id: number;
  name: string;
  price: number;
  emoji: string;
  specs: Record<string, string | number>;
}

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1, name: "RTX 4090", price: 59999, emoji: "🎮",
    specs: { VRAM: "24GB GDDR6X", "Çekirdek": 16384, "Boost": "2.52 GHz", TDP: "450W", "Performans Skoru": 100 }
  },
  {
    id: 2, name: "RX 7900 XTX", price: 42999, emoji: "🔴",
    specs: { VRAM: "24GB GDDR6", "Çekirdek": 12288, "Boost": "2.50 GHz", TDP: "355W", "Performans Skoru": 87 }
  },
  {
    id: 3, name: "RTX 4080 Super", price: 44999, emoji: "💚",
    specs: { VRAM: "16GB GDDR6X", "Çekirdek": 10240, "Boost": "2.55 GHz", TDP: "320W", "Performans Skoru": 82 }
  },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberCompareWidget() {
  const [selected, setSelected] = useState<Product[]>([SAMPLE_PRODUCTS[0], SAMPLE_PRODUCTS[1]]);
  const [view, setView] = useState<"grid" | "table">("table");

  const addProduct = (p: Product) => {
    if (!selected.find(s => s.id === p.id) && selected.length < 3) {
      setSelected([...selected, p]);
    }
  };

  const remove = (id: number) => setSelected(selected.filter(p => p.id !== id));

  const allKeys = Object.keys(SAMPLE_PRODUCTS[0].specs);

  const getBest = (key: string) => {
    const vals = selected.map(p => Number(String(p.specs[key]).replace(/[^0-9.]/g, "")) || 0);
    const max = Math.max(...vals);
    return selected.findIndex(p => Number(String(p.specs[key]).replace(/[^0-9.]/g, "")) === max);
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <GitCompare className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Ürün Karşılaştır</span>
        </div>
        <div className="flex items-center gap-1">
          {(["grid", "table"] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className="px-2 py-1 text-[6px] font-black uppercase border transition-all"
              style={{ clipPath: clip(3), borderColor: view === v ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.06)", color: view === v ? "#00ff41" : "rgba(255,255,255,0.2)", background: view === v ? "rgba(0,255,65,0.06)" : "transparent" }}>
              {v === "grid" ? "Kart" : "Tablo"}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {/* Product selector chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {SAMPLE_PRODUCTS.map(p => {
            const isSelected = !!selected.find(s => s.id === p.id);
            return (
              <button key={p.id} onClick={() => isSelected ? remove(p.id) : addProduct(p)}
                className="flex items-center gap-1.5 px-2.5 py-1 border text-[8px] font-bold transition-all"
                style={{ clipPath: clip(5), borderColor: isSelected ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)", background: isSelected ? "rgba(0,255,65,0.08)" : "transparent", color: isSelected ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                <span>{p.emoji}</span>
                <span>{p.name}</span>
                {isSelected ? <Minus className="h-2.5 w-2.5" /> : <Plus className="h-2.5 w-2.5" />}
              </button>
            );
          })}
        </div>

        {/* Comparison */}
        {selected.length >= 2 && (
          <AnimatePresence mode="wait">
            {view === "table" ? (
              <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/6">
                      <th className="text-[7px] font-mono text-white/20 uppercase py-2 pr-3">Özellik</th>
                      {selected.map(p => (
                        <th key={p.id} className="text-[8px] font-black py-2 px-2 text-center"
                          style={{ fontFamily: "'Barlow Condensed',sans-serif", color: "rgba(255,255,255,0.6)" }}>
                          <div>{p.emoji}</div>
                          <div className="font-black">{p.name}</div>
                          <div className="text-[8px] font-black text-primary">{p.price.toLocaleString("tr-TR")}₺</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allKeys.map((key, ki) => {
                      const bestIdx = getBest(key);
                      return (
                        <tr key={key} className="border-b border-white/4 last:border-0">
                          <td className="text-[7px] font-mono text-white/25 py-1.5 pr-3 whitespace-nowrap">{key}</td>
                          {selected.map((p, pi) => (
                            <td key={p.id} className="text-[8px] font-mono py-1.5 px-2 text-center"
                              style={{ color: pi === bestIdx ? "#00ff41" : "rgba(255,255,255,0.45)" }}>
                              {pi === bestIdx && <Trophy className="h-2.5 w-2.5 text-primary inline mr-0.5" />}
                              {String(p.specs[key])}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </motion.div>
            ) : (
              <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${selected.length},1fr)` }}>
                {selected.map(p => (
                  <div key={p.id} className="border border-white/8 bg-white/2 p-3 text-center" style={{ clipPath: clip(8) }}>
                    <div className="text-3xl mb-2">{p.emoji}</div>
                    <div className="text-[9px] font-black text-white/70 mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</div>
                    <div className="text-sm font-black text-primary mb-3" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.price.toLocaleString("tr-TR")}₺</div>
                    <div className="space-y-1">
                      {Object.entries(p.specs).slice(0, 4).map(([k, v]) => (
                        <div key={k} className="flex justify-between text-[6px] font-mono">
                          <span className="text-white/20">{k}</span>
                          <span className="text-white/50">{String(v)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
