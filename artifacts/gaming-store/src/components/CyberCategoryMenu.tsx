import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, Cpu, HardDrive, Wind, Mouse, Headphones, Keyboard, Wifi, Zap, ChevronRight, Search } from "lucide-react";
import { Link } from "wouter";

interface Category {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  count: number;
  sub: string[];
  hot?: boolean;
}

const CATEGORIES: Category[] = [
  { id: "gpu", label: "Ekran Kartı", icon: Monitor, color: "#00ff41", count: 148, sub: ["NVIDIA", "AMD", "ASUS ROG", "MSI Gaming", "Gainward"], hot: true },
  { id: "cpu", label: "İşlemci", icon: Cpu, color: "#00d4ff", count: 92, sub: ["Intel Core i9", "AMD Ryzen 9", "Intel Core i7", "AMD Ryzen 7", "Gaming Series"] },
  { id: "ram", label: "RAM", icon: HardDrive, color: "#a78bfa", count: 76, sub: ["DDR5", "DDR4", "Corsair", "Kingston", "G.Skill Trident"] },
  { id: "ssd", label: "SSD / Depolama", icon: HardDrive, color: "#f59e0b", count: 124, sub: ["NVMe PCIe 5.0", "PCIe 4.0", "Samsung 990 Pro", "WD Black", "Seagate"] },
  { id: "cooling", label: "Soğutma", icon: Wind, color: "#34d399", count: 58, sub: ["AIO Sıvı", "Hava Soğutma", "ARCTIC", "Noctua", "Corsair Hydro"] },
  { id: "peripherals", label: "Çevre Birimleri", icon: Mouse, color: "#f97316", count: 215, sub: ["Gaming Mouse", "Gaming Klavye", "Gaming Kulaklık", "Mousepad", "Webcam"] },
  { id: "monitor", label: "Monitör", icon: Monitor, color: "#ec4899", count: 67, sub: ["4K OLED", "1440p IPS", "144Hz+", "ASUS ROG", "LG UltraGear"], hot: true },
  { id: "network", label: "Ağ Ekipmanı", icon: Wifi, color: "#06b6d4", count: 43, sub: ["WiFi 7 Router", "Mesh Sistem", "ASUS", "TP-Link", "Netgear"] },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface CyberCategoryMenuProps {
  compact?: boolean;
}

export function CyberCategoryMenu({ compact = false }: CyberCategoryMenuProps) {
  const [active, setActive] = useState<string | null>("gpu");
  const [search, setSearch] = useState("");

  const activeCategory = CATEGORIES.find(c => c.id === active);
  const filtered = search
    ? CATEGORIES.filter(c => c.label.toLowerCase().includes(search.toLowerCase()))
    : CATEGORIES;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Zap className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Kategoriler</span>
        <span className="text-[7px] font-mono text-white/15 ml-auto">{CATEGORIES.reduce((s, c) => s + c.count, 0)} ürün</span>
      </div>

      {/* Search */}
      <div className="px-3 pt-3 pb-2">
        <div className="flex items-center gap-2 border border-white/8 bg-white/2 px-2.5 py-1.5" style={{ clipPath: clip(5) }}>
          <Search className="h-3 w-3 text-white/15" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Kategori ara…"
            className="flex-1 bg-transparent text-[8px] font-mono text-white/50 placeholder:text-white/15 outline-none" />
        </div>
      </div>

      <div className="flex">
        {/* Category list */}
        <div className="w-40 border-r border-white/5 py-1">
          {filtered.map(cat => {
            const Icon = cat.icon;
            const isActive = active === cat.id;
            return (
              <button key={cat.id}
                onClick={() => setActive(isActive ? null : cat.id)}
                className="flex items-center gap-2 w-full px-3 py-2 transition-all group"
                style={{ background: isActive ? `${cat.color}08` : "transparent" }}>
                <Icon className="h-3.5 w-3.5 shrink-0 transition-colors"
                  style={{ color: isActive ? cat.color : "rgba(255,255,255,0.2)" }} />
                <div className="flex-1 text-left min-w-0">
                  <div className="text-[8px] font-mono truncate" style={{ color: isActive ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.3)" }}>{cat.label}</div>
                  {!compact && <div className="text-[6px] font-mono text-white/15">{cat.count} ürün</div>}
                </div>
                {cat.hot && (
                  <span className="text-[5px] font-black border border-red-500/30 bg-red-500/10 text-red-400 px-1 py-px shrink-0"
                    style={{ clipPath: clip(2) }}>HOT</span>
                )}
                {isActive && <div className="w-0.5 h-4 shrink-0" style={{ background: cat.color }} />}
              </button>
            );
          })}
        </div>

        {/* Subcategories panel */}
        <div className="flex-1 p-3">
          <AnimatePresence mode="wait">
            {activeCategory ? (
              <motion.div key={activeCategory.id}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}>
                <div className="text-[7px] font-mono text-white/15 uppercase mb-2">{activeCategory.label} — Alt Kategoriler</div>
                <div className="space-y-1">
                  {activeCategory.sub.map((s, i) => (
                    <motion.div key={s} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                      <Link href={`/products?category=${activeCategory.id}&sub=${encodeURIComponent(s)}`}>
                        <button className="flex items-center gap-2 w-full px-2 py-1.5 border border-white/4 bg-white/1 hover:border-white/12 hover:bg-white/3 transition-all group"
                          style={{ clipPath: clip(5) }}>
                          <ChevronRight className="h-2.5 w-2.5 transition-colors group-hover:text-white/60"
                            style={{ color: activeCategory.color }} />
                          <span className="text-[8px] font-mono text-white/40 group-hover:text-white/65 transition-colors">{s}</span>
                        </button>
                      </Link>
                    </motion.div>
                  ))}
                </div>
                <Link href={`/products?category=${activeCategory.id}`}>
                  <button className="mt-3 w-full py-1.5 text-[7px] font-black uppercase border transition-all hover:bg-opacity-20"
                    style={{ clipPath: clip(5), borderColor: `${activeCategory.color}30`, color: activeCategory.color, background: `${activeCategory.color}06`, fontFamily: "'Barlow Condensed',sans-serif" }}>
                    Tümünü Gör ({activeCategory.count})
                  </button>
                </Link>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex items-center justify-center h-32 text-[8px] font-mono text-white/15">
                Kategori seçin
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
