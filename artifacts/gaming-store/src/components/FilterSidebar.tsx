import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface FilterGroup {
  label: string;
  key: string;
  options: string[];
}

const FILTER_GROUPS: FilterGroup[] = [
  { label: "Marka", key: "brand", options: ["ASUS ROG", "MSI", "Gigabyte", "NVIDIA", "AMD", "Corsair", "be quiet!", "Noctua"] },
  { label: "Fiyat Aralığı", key: "price", options: ["0 - 1.000₺", "1.000 - 5.000₺", "5.000 - 15.000₺", "15.000₺+"] },
  { label: "Stok Durumu", key: "stock", options: ["Stokta Var", "Tükendi Dahil"] },
  { label: "Sıralama", key: "sort", options: ["En Çok Satan", "En Düşük Fiyat", "En Yüksek Fiyat", "En Yeni", "En Yüksek Puan"] },
];

interface Props {
  activeFilters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  onClear: () => void;
}

export function FilterSidebar({ activeFilters, onFilterChange, onClear }: Props) {
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(["brand", "price"]));
  const activeCount = Object.keys(activeFilters).length;

  const toggleGroup = (key: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden sticky top-20" style={{ clipPath: clip(12) }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/1">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary/40" />
          <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">FİLTRELER</span>
          {activeCount > 0 && (
            <span className="w-4 h-4 flex items-center justify-center rounded-full bg-primary text-black text-[7px] font-black">{activeCount}</span>
          )}
        </div>
        {activeCount > 0 && (
          <button onClick={onClear} className="flex items-center gap-1 text-[7px] font-mono text-white/20 hover:text-secondary transition-colors">
            <X className="h-2.5 w-2.5" /> Temizle
          </button>
        )}
      </div>

      {/* Filter groups */}
      {FILTER_GROUPS.map(group => (
        <div key={group.key} className="border-b border-white/4 last:border-0">
          <button onClick={() => toggleGroup(group.key)}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/1 transition-colors">
            <span className="text-[8px] font-mono font-black text-white/25 uppercase tracking-wider">{group.label}</span>
            <ChevronDown className={`h-3 w-3 text-white/10 transition-transform ${openGroups.has(group.key) ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence initial={false}>
            {openGroups.has(group.key) && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                <div className="px-4 pb-3 space-y-1.5">
                  {group.options.map(opt => {
                    const active = activeFilters[group.key] === opt;
                    return (
                      <button key={opt} onClick={() => onFilterChange(group.key, active ? "" : opt)}
                        className="w-full flex items-center gap-2 text-left transition-all"
                      >
                        <div className="w-3.5 h-3.5 border flex items-center justify-center shrink-0 transition-all"
                          style={{ borderColor: active ? "rgba(0,255,65,0.6)" : "rgba(255,255,255,0.12)", background: active ? "rgba(0,255,65,0.2)" : "transparent", clipPath: clip(2) }}>
                          {active && <div className="w-1.5 h-1.5 bg-primary" />}
                        </div>
                        <span className="text-[9px] font-mono transition-colors" style={{ color: active ? "rgba(0,255,65,0.8)" : "rgba(255,255,255,0.3)" }}>
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
