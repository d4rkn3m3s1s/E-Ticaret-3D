import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, Cpu, HardDrive, Keyboard, Mouse, Headphones, Plus, Trash2, DollarSign, ShoppingCart } from "lucide-react";

interface SetupItem {
  id: string;
  category: string;
  name: string;
  price: number;
  brand: string;
}

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const CATEGORIES = [
  { key: "gpu", label: "GPU", icon: Cpu, color: "#00ff41" },
  { key: "cpu", label: "CPU", icon: Cpu, color: "#00d4ff" },
  { key: "monitor", label: "Monitör", icon: Monitor, color: "#ff6b00" },
  { key: "keyboard", label: "Klavye", icon: Keyboard, color: "#ff00aa" },
  { key: "mouse", label: "Mouse", icon: Mouse, color: "#f59e0b" },
  { key: "headset", label: "Kulaklık", icon: Headphones, color: "#a78bfa" },
  { key: "storage", label: "Depolama", icon: HardDrive, color: "#34d399" },
];

const SAMPLE_ITEMS: Record<string, SetupItem[]> = {
  gpu: [
    { id: "gpu1", category: "gpu", name: "RTX 4090 Founders Edition", price: 45999, brand: "NVIDIA" },
    { id: "gpu2", category: "gpu", name: "RTX 4080 SUPER", price: 31999, brand: "ASUS ROG" },
    { id: "gpu3", category: "gpu", name: "RX 7900 XTX", price: 24999, brand: "MSI" },
  ],
  cpu: [
    { id: "cpu1", category: "cpu", name: "Ryzen 9 7950X3D", price: 18999, brand: "AMD" },
    { id: "cpu2", category: "cpu", name: "Core i9-14900K", price: 16499, brand: "Intel" },
    { id: "cpu3", category: "cpu", name: "Ryzen 7 7800X3D", price: 11999, brand: "AMD" },
  ],
  monitor: [
    { id: "mon1", category: "monitor", name: "ROG Swift 27\" 4K 144Hz", price: 14999, brand: "ASUS" },
    { id: "mon2", category: "monitor", name: "LG 32GN750 32\" 240Hz", price: 7999, brand: "LG" },
    { id: "mon3", category: "monitor", name: "Samsung Odyssey G7 27\"", price: 9499, brand: "Samsung" },
  ],
  keyboard: [
    { id: "kb1", category: "keyboard", name: "ROG Strix Flare II Animate", price: 3299, brand: "ASUS" },
    { id: "kb2", category: "keyboard", name: "Corsair K100 RGB", price: 4499, brand: "Corsair" },
    { id: "kb3", category: "keyboard", name: "Razer BlackWidow V4", price: 2999, brand: "Razer" },
  ],
  mouse: [
    { id: "ms1", category: "mouse", name: "Logitech G Pro X Superlight 2", price: 2199, brand: "Logitech" },
    { id: "ms2", category: "mouse", name: "Razer DeathAdder V3 Pro", price: 1999, brand: "Razer" },
    { id: "ms3", category: "mouse", name: "SteelSeries Aerox 5", price: 1499, brand: "SteelSeries" },
  ],
  headset: [
    { id: "hs1", category: "headset", name: "SteelSeries Arctis Nova Pro", price: 4999, brand: "SteelSeries" },
    { id: "hs2", category: "headset", name: "Corsair HS80 RGB Wireless", price: 2499, brand: "Corsair" },
    { id: "hs3", category: "headset", name: "HyperX Cloud Alpha Wireless", price: 2999, brand: "HyperX" },
  ],
  storage: [
    { id: "st1", category: "storage", name: "Samsung 990 Pro 2TB NVMe", price: 3299, brand: "Samsung" },
    { id: "st2", category: "storage", name: "WD Black SN850X 2TB", price: 2799, brand: "WD" },
    { id: "st3", category: "storage", name: "Seagate FireCuda 530 2TB", price: 2599, brand: "Seagate" },
  ],
};

export function GamingSetupBuilder() {
  const [selectedCat, setSelectedCat] = useState("gpu");
  const [setup, setSetup] = useState<SetupItem[]>([]);

  const addItem = (item: SetupItem) => {
    setSetup(s => {
      const filtered = s.filter(x => x.category !== item.category);
      return [...filtered, item];
    });
  };

  const removeItem = (id: string) => setSetup(s => s.filter(x => x.id !== id));

  const total = setup.reduce((sum, x) => sum + x.price, 0);
  const catCfg = CATEGORIES.find(c => c.key === selectedCat)!;
  const items = SAMPLE_ITEMS[selectedCat] ?? [];

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-black/40">
        <ShoppingCart className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Gaming Setup Builder
        </span>
        {total > 0 && (
          <div className="ml-auto flex items-center gap-1">
            <DollarSign className="h-3 w-3 text-primary" />
            <span className="text-sm font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
              {total.toLocaleString("tr-TR")} ₺
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 divide-x divide-white/5">
        {/* Category selector */}
        <div className="border-r border-white/5 py-2">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const isSelected = cat.key === selectedCat;
            const inSetup = setup.some(x => x.category === cat.key);
            return (
              <button key={cat.key} onClick={() => setSelectedCat(cat.key)}
                className={`w-full flex items-center gap-2 px-3 py-2 transition-all ${isSelected ? "bg-primary/8" : "hover:bg-white/2"}`}>
                <Icon className="h-3 w-3 shrink-0" style={{ color: isSelected ? cat.color : "rgba(255,255,255,0.25)" }} />
                <span className="text-[9px] font-mono" style={{ color: isSelected ? cat.color : "rgba(255,255,255,0.35)" }}>{cat.label}</span>
                {inSetup && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cat.color }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Item list */}
        <div className="py-2 px-2 space-y-1.5">
          {items.map(item => {
            const inSetup = setup.some(x => x.id === item.id);
            return (
              <button key={item.id} onClick={() => addItem(item)}
                className={`w-full text-left p-2 border transition-all ${inSetup ? "border-primary/40 bg-primary/8" : "border-white/5 hover:border-white/15 bg-black/20"}`}
                style={{ clipPath: clip(5) }}>
                <div className="text-[7px] font-mono text-white/25 uppercase">{item.brand}</div>
                <div className="text-[9px] font-bold text-white/70 line-clamp-2" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</div>
                <div className="text-[9px] font-black text-primary mt-0.5">{item.price.toLocaleString("tr-TR")} ₺</div>
              </button>
            );
          })}
        </div>

        {/* Setup summary */}
        <div className="py-2 px-2 space-y-1.5">
          <div className="text-[7px] font-mono text-white/20 uppercase px-1 mb-2">Seçilenler ({setup.length})</div>
          {setup.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2">
              <Plus className="h-5 w-5 text-white/10" />
              <span className="text-[7px] font-mono text-white/15 text-center">Sol taraftan bileşen seç</span>
            </div>
          ) : (
            <AnimatePresence>
              {CATEGORIES.map(cat => {
                const item = setup.find(x => x.category === cat.key);
                if (!item) return null;
                return (
                  <motion.div key={item.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-start gap-1.5 p-1.5 border border-white/5 bg-black/20"
                    style={{ clipPath: clip(4) }}>
                    <div className="flex-1 min-w-0">
                      <div className="text-[6px] font-mono uppercase" style={{ color: cat.color }}>{cat.label}</div>
                      <div className="text-[8px] font-bold text-white/60 line-clamp-1">{item.name}</div>
                      <div className="text-[8px] font-black text-primary">{item.price.toLocaleString("tr-TR")} ₺</div>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="p-0.5 text-white/15 hover:text-red-400 transition-colors shrink-0 mt-0.5">
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          {total > 0 && (
            <div className="pt-2 border-t border-white/5 space-y-1.5 mt-2">
              <div className="flex justify-between">
                <span className="text-[7px] font-mono text-white/30">Toplam</span>
                <span className="text-[10px] font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {total.toLocaleString("tr-TR")} ₺
                </span>
              </div>
              <button className="w-full py-1.5 text-[8px] font-black uppercase tracking-wide text-black bg-primary hover:bg-primary/90 transition-colors"
                style={{ clipPath: clip(5), fontFamily: "'Barlow Condensed',sans-serif" }}>
                Tümünü Sepete Ekle
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
