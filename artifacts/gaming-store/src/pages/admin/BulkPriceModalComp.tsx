import { useState } from "react";
import { motion } from "framer-motion";
import { Layers, X, AlertTriangle } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const OPERATIONS = [
  { value: "percent_increase", label: "% Zam (Artır)", color: "#ef4444" },
  { value: "percent_decrease", label: "% İndirim (Azalt)", color: "#00ff41" },
  { value: "fixed_increase", label: "Sabit Artır (₺)", color: "#f59e0b" },
  { value: "fixed_decrease", label: "Sabit Azalt (₺)", color: "#3b82f6" },
  { value: "set", label: "Sabit Fiyat Belirle (₺)", color: "#a78bfa" },
];

interface Props {
  categories: any[];
  brands: string[];
  onClose: () => void;
  onApply: (filter: string, filterValue: string, operation: string, value: string) => Promise<void>;
  toast: any;
}

export function BulkPriceModalComp({ categories, brands, onClose, onApply }: Props) {
  const [filter, setFilter] = useState("all");
  const [filterValue, setFilterValue] = useState("");
  const [operation, setOperation] = useState("percent_increase");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(false);

  const selectedOp = OPERATIONS.find(o => o.value === operation);

  const handleApply = async () => {
    if (!value || parseFloat(value) <= 0) return;
    setLoading(true);
    try { await onApply(filter, filterValue, operation, value); }
    finally { setLoading(false); }
  };

  const getPreviewText = () => {
    const v = parseFloat(value);
    if (isNaN(v)) return "Değer girin";
    const examples = [5999, 12999, 34999, 89999];
    return examples.map(p => {
      let after = p;
      if (operation === "percent_increase") after = p * (1 + v / 100);
      else if (operation === "percent_decrease") after = p * (1 - v / 100);
      else if (operation === "fixed_increase") after = p + v;
      else if (operation === "fixed_decrease") after = Math.max(1, p - v);
      else if (operation === "set") after = v;
      return `${p.toLocaleString("tr-TR")} ₺ → ${Math.round(after).toLocaleString("tr-TR")} ₺`;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-lg border border-amber-400/30 bg-[#080808] overflow-hidden" style={{ clipPath: clip(14) }}>
        <div className="h-[2px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div className="flex items-center gap-3"><Layers className="h-4 w-4 text-amber-400" /><h3 className="font-mono font-black text-base text-amber-400">TOPLU FİYAT GÜNCELLEME</h3></div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-6 space-y-5">
          {/* Warning */}
          <div className="flex items-start gap-3 p-3 border border-amber-400/20 bg-amber-400/5" style={{ clipPath: clip(6) }}>
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[9px] font-mono text-amber-400/70 leading-relaxed">Bu işlem geri alınamaz. Değişiklikler veritabanına anında uygulanır. Onaylamadan önce önizlemeyi kontrol edin.</div>
          </div>

          {/* Filter */}
          <div>
            <div className="text-[8px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// HEDEF ÜRÜNLER</div>
            <div className="grid grid-cols-3 gap-2">
              {[{ value: "all", label: "Tüm Ürünler" }, { value: "brand", label: "Marka" }, { value: "category", label: "Kategori" }].map(f => (
                <button key={f.value} onClick={() => { setFilter(f.value); setFilterValue(""); }}
                  className="px-3 py-2 text-[9px] font-mono font-black uppercase tracking-wider transition-all"
                  style={{ clipPath: clip(5), background: filter === f.value ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${filter === f.value ? "rgba(245,158,11,0.5)" : "rgba(255,255,255,0.08)"}`, color: filter === f.value ? "#f59e0b" : "rgba(255,255,255,0.3)" }}>
                  {f.label}
                </button>
              ))}
            </div>
            {filter === "brand" && (
              <select value={filterValue} onChange={e => setFilterValue(e.target.value)} className="mt-2 w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-amber-400/50 transition-colors" style={{ clipPath: clip(5) }}>
                <option value="">Marka seçin...</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            )}
            {filter === "category" && (
              <select value={filterValue} onChange={e => setFilterValue(e.target.value)} className="mt-2 w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-amber-400/50 transition-colors" style={{ clipPath: clip(5) }}>
                <option value="">Kategori seçin...</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
          </div>

          {/* Operation */}
          <div>
            <div className="text-[8px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// İŞLEM</div>
            <div className="grid grid-cols-1 gap-1.5">
              {OPERATIONS.map(op => (
                <button key={op.value} onClick={() => setOperation(op.value)}
                  className="flex items-center gap-3 px-3 py-2 text-[10px] font-mono text-left transition-all"
                  style={{ clipPath: clip(5), background: operation === op.value ? `${op.color}12` : "rgba(255,255,255,0.03)", border: `1px solid ${operation === op.value ? `${op.color}40` : "rgba(255,255,255,0.06)"}`, color: operation === op.value ? op.color : "rgba(255,255,255,0.4)" }}>
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: operation === op.value ? op.color : "rgba(255,255,255,0.1)" }} />
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          {/* Value */}
          <div>
            <div className="text-[8px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// DEĞER {operation.includes("percent") ? "(YÜZDE %)" : "(₺)"}</div>
            <div className="flex items-center gap-2">
              <input type="number" min="0" step="0.01" value={value} onChange={e => { setValue(e.target.value); setPreview(true); }}
                placeholder={operation.includes("percent") ? "Örn: 10 → %10" : "Örn: 500 → 500₺"}
                className="flex-1 px-3 py-2.5 text-sm font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-amber-400/50 transition-colors"
                style={{ clipPath: clip(6), borderColor: selectedOp ? `${selectedOp.color}30` : undefined }} />
              <div className="text-xl font-black" style={{ color: selectedOp?.color }}>{operation.includes("percent") ? "%" : "₺"}</div>
            </div>
          </div>

          {/* Preview */}
          {preview && value && parseFloat(value) > 0 && (
            <div className="p-3 border border-white/6" style={{ clipPath: clip(6) }}>
              <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-2">/// ÖNİZLEME (örnek fiyatlar)</div>
              <div className="grid grid-cols-2 gap-1">
                {(Array.isArray(getPreviewText()) ? getPreviewText() as string[] : []).map((t, i) => <div key={i} className="text-[9px] font-mono text-white/40">{t}</div>)}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button onClick={handleApply} disabled={loading || !value || parseFloat(value) <= 0 || (filter !== "all" && !filterValue)}
              className="flex-1 px-4 py-2.5 text-[10px] font-mono font-black uppercase tracking-widest text-black transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "#f59e0b", clipPath: clip(6) }}>
              {loading ? "Uygulanıyor..." : "UYGULA"}
            </button>
            <button onClick={onClose} className="px-4 py-2.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)", clipPath: clip(6) }}>
              İptal
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
