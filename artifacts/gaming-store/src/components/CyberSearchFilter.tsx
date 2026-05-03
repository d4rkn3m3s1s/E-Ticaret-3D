import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, X, ChevronDown, ChevronUp, Search, Check } from "lucide-react";

interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

interface FilterSection {
  id: string;
  label: string;
  options: FilterOption[];
  multi?: boolean;
}

const FILTERS: FilterSection[] = [
  {
    id: "category",
    label: "Kategori",
    multi: false,
    options: [
      { id: "gpu", label: "Ekran Kartı", count: 148 },
      { id: "cpu", label: "İşlemci", count: 92 },
      { id: "ram", label: "RAM", count: 76 },
      { id: "ssd", label: "SSD", count: 124 },
      { id: "monitor", label: "Monitör", count: 67 },
      { id: "cooler", label: "Soğutma", count: 58 },
    ],
  },
  {
    id: "brand",
    label: "Marka",
    multi: true,
    options: [
      { id: "asus", label: "ASUS ROG", count: 89 },
      { id: "nvidia", label: "NVIDIA", count: 64 },
      { id: "amd", label: "AMD", count: 72 },
      { id: "corsair", label: "Corsair", count: 45 },
      { id: "samsung", label: "Samsung", count: 38 },
      { id: "msi", label: "MSI", count: 52 },
    ],
  },
  {
    id: "price",
    label: "Fiyat Aralığı",
    multi: false,
    options: [
      { id: "0-5000", label: "0 – 5.000₺" },
      { id: "5000-15000", label: "5.000 – 15.000₺" },
      { id: "15000-30000", label: "15.000 – 30.000₺" },
      { id: "30000-60000", label: "30.000 – 60.000₺" },
      { id: "60000+", label: "60.000₺ ve üzeri" },
    ],
  },
  {
    id: "rating",
    label: "Minimum Puan",
    multi: false,
    options: [
      { id: "4.5", label: "★ 4.5 ve üzeri" },
      { id: "4.0", label: "★ 4.0 ve üzeri" },
      { id: "3.5", label: "★ 3.5 ve üzeri" },
    ],
  },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface CyberSearchFilterProps {
  onFilterChange?: (filters: Record<string, string[]>) => void;
}

export function CyberSearchFilter({ onFilterChange }: CyberSearchFilterProps) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["category"]));
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [search, setSearch] = useState("");

  const totalActive = Object.values(selected).flat().length;

  const toggleExpanded = (id: string) => setExpanded(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const toggleOption = (sectionId: string, optionId: string, multi?: boolean) => {
    setSelected(prev => {
      const current = prev[sectionId] ?? [];
      let next: string[];
      if (multi) {
        next = current.includes(optionId) ? current.filter(x => x !== optionId) : [...current, optionId];
      } else {
        next = current.includes(optionId) ? [] : [optionId];
      }
      const result = { ...prev, [sectionId]: next };
      onFilterChange?.(result);
      return result;
    });
  };

  const clearAll = () => { setSelected({}); onFilterChange?.({}); };

  return (
    <div className="relative">
      {/* Trigger button */}
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 border border-white/8 bg-white/2 hover:border-primary/30 hover:bg-primary/5 px-4 py-2 transition-all"
        style={{ clipPath: clip(7) }}>
        <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: totalActive > 0 ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
        <span className="text-[9px] font-black uppercase tracking-widest"
          style={{ color: totalActive > 0 ? "#00ff41" : "rgba(255,255,255,0.4)", fontFamily: "'Barlow Condensed',sans-serif" }}>
          Filtrele {totalActive > 0 && `(${totalActive})`}
        </span>
        {open ? <ChevronUp className="h-3 w-3 text-white/20" /> : <ChevronDown className="h-3 w-3 text-white/20" />}
      </button>

      {/* Filter panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="absolute top-full left-0 mt-2 w-72 z-30 border border-white/12 overflow-hidden shadow-2xl"
            style={{ clipPath: clip(12), background: "#080808" }}>

            <div className="h-0.5" style={{ background: "linear-gradient(90deg, #00ff4160, transparent)" }} />

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="h-3 w-3 text-primary" />
                <span className="text-[9px] font-black uppercase text-white/50"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Filtreler</span>
              </div>
              <div className="flex items-center gap-2">
                {totalActive > 0 && (
                  <button onClick={clearAll} className="text-[7px] font-mono text-red-400/60 hover:text-red-400 transition-colors">
                    Temizle
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="text-white/15 hover:text-white/50 transition-colors">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Search within filters */}
            <div className="px-3 py-2 border-b border-white/4">
              <div className="flex items-center gap-2 border border-white/6 bg-white/2 px-2.5 py-1.5" style={{ clipPath: clip(4) }}>
                <Search className="h-3 w-3 text-white/15" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Filtre ara…"
                  className="flex-1 bg-transparent text-[7px] font-mono text-white/50 placeholder:text-white/15 outline-none" />
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {FILTERS.map(section => {
                const isExpanded = expanded.has(section.id);
                const sectionSelected = selected[section.id] ?? [];
                const filteredOptions = search
                  ? section.options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
                  : section.options;

                if (filteredOptions.length === 0) return null;

                return (
                  <div key={section.id} className="border-b border-white/4 last:border-0">
                    <button
                      onClick={() => toggleExpanded(section.id)}
                      className="flex items-center justify-between w-full px-4 py-2.5 hover:bg-white/2 transition-colors">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] font-black text-white/50 uppercase"
                          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{section.label}</span>
                        {sectionSelected.length > 0 && (
                          <span className="text-[6px] font-black px-1.5 py-px"
                            style={{ clipPath: clip(2), background: "#00ff41", color: "#000" }}>
                            {sectionSelected.length}
                          </span>
                        )}
                      </div>
                      {isExpanded ? <ChevronUp className="h-3 w-3 text-white/15" /> : <ChevronDown className="h-3 w-3 text-white/15" />}
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                          className="overflow-hidden">
                          <div className="px-4 pb-2 space-y-0.5">
                            {filteredOptions.map(option => {
                              const isSelected = sectionSelected.includes(option.id);
                              return (
                                <button key={option.id}
                                  onClick={() => toggleOption(section.id, option.id, section.multi)}
                                  className="flex items-center gap-2 w-full py-1.5 hover:bg-white/3 transition-colors px-1 rounded"
                                  style={{ textAlign: "left" }}>
                                  <div className="w-3.5 h-3.5 flex items-center justify-center border transition-all"
                                    style={{ clipPath: clip(3), borderColor: isSelected ? "#00ff41" : "rgba(255,255,255,0.15)", background: isSelected ? "#00ff41" : "transparent" }}>
                                    {isSelected && <Check className="h-2 w-2 text-black" />}
                                  </div>
                                  <span className="text-[8px] font-mono flex-1" style={{ color: isSelected ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.3)" }}>
                                    {option.label}
                                  </span>
                                  {option.count !== undefined && (
                                    <span className="text-[6px] font-mono text-white/15">{option.count}</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Apply */}
            <div className="px-4 py-3 border-t border-white/5 bg-black/20">
              <button onClick={() => setOpen(false)}
                className="w-full py-2 text-[9px] font-black uppercase text-black"
                style={{ clipPath: clip(5), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
                {totalActive > 0 ? `${totalActive} Filtre Uygula` : "Filtre Uygula"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
