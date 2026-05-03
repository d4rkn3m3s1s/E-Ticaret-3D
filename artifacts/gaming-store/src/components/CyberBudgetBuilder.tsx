import { useState } from "react";
import { motion } from "framer-motion";
import { Calculator, Plus, Minus, ShoppingCart, Check } from "lucide-react";

interface ConfigItem {
  id: string;
  category: string;
  selected: string;
  price: number;
  emoji: string;
}

const CONFIGS: Record<string, { items: string[]; prices: number[]; emoji: string }> = {
  gpu: { items: ["RTX 4090", "RTX 4080", "RTX 4070 Ti", "RTX 4070"], prices: [59999, 44999, 36999, 28999], emoji: "🎮" },
  cpu: { items: ["Ryzen 9 7950X3D", "Ryzen 9 7900X3D", "Intel i9-14900KS", "Ryzen 7 7700X"], prices: [28999, 21999, 32999, 18999], emoji: "⚡" },
  ram: { items: ["64GB DDR5-6400", "32GB DDR5-6000", "16GB DDR5-5600", "32GB DDR4-3600"], prices: [12999, 6999, 3999, 4999], emoji: "🧩" },
  storage: { items: ["2TB NVMe Gen5", "1TB NVMe Gen5", "2TB NVMe Gen4", "1TB SATA SSD"], prices: [8999, 5999, 4999, 2999], emoji: "💾" },
  monitor: { items: ["27\" OLED 240Hz", "27\" QD-OLED 165Hz", "32\" VA 165Hz", "24\" IPS 360Hz"], prices: [24999, 19999, 12999, 14999], emoji: "🖥️" },
};

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberBudgetBuilder() {
  const [configs, setConfigs] = useState<ConfigItem[]>([
    { id: "gpu", category: "gpu", selected: "RTX 4090", price: 59999, emoji: "🎮" },
    { id: "cpu", category: "cpu", selected: "Ryzen 9 7950X3D", price: 28999, emoji: "⚡" },
  ]);

  const totalPrice = configs.reduce((sum, c) => sum + c.price, 0);

  const handleSelect = (id: string, item: string) => {
    setConfigs(prev =>
      prev.map(c => {
        if (c.id === id) {
          const idx = CONFIGS[c.category].items.indexOf(item);
          return { ...c, selected: item, price: CONFIGS[c.category].prices[idx] };
        }
        return c;
      })
    );
  };

  const addConfig = (cat: string) => {
    if (configs.some(c => c.category === cat)) return;
    const first = CONFIGS[cat].items[0];
    setConfigs(prev => [...prev, { id: cat, category: cat, selected: first, price: CONFIGS[cat].prices[0], emoji: CONFIGS[cat].emoji }]);
  };

  const removeConfig = (id: string) => setConfigs(prev => prev.filter(c => c.id !== id));

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Calculator className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Bütçe Hesaplayıcı</span>
      </div>

      <div className="p-4 space-y-3">
        {/* Selected items */}
        {configs.map(config => (
          <motion.div key={config.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-white/4 bg-white/1 p-3">

            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{config.emoji}</span>
                <div className="text-[8px] font-mono uppercase text-white/20">{config.category}</div>
              </div>
              <button onClick={() => removeConfig(config.id)}
                className="text-white/20 hover:text-red-400 transition-colors">
                <Minus className="h-3 w-3" />
              </button>
            </div>

            {/* Selector buttons */}
            <div className="flex flex-wrap gap-1">
              {CONFIGS[config.category].items.map(item => (
                <button key={item} onClick={() => handleSelect(config.id, item)}
                  className="px-2 py-1 text-[7px] font-mono border transition-all"
                  style={{
                    clipPath: clip(3),
                    borderColor: config.selected === item ? "#00ff4150" : "rgba(255,255,255,0.1)",
                    background: config.selected === item ? "rgba(0,255,65,0.1)" : "transparent",
                    color: config.selected === item ? "#00ff41" : "rgba(255,255,255,0.3)",
                  }}>
                  {item}
                </button>
              ))}
            </div>

            {/* Price */}
            <div className="mt-2 text-[9px] font-black font-mono text-right" style={{ color: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
              {config.price.toLocaleString("tr-TR")}₺
            </div>
          </motion.div>
        ))}

        {/* Add more categories */}
        {Object.keys(CONFIGS).length > configs.length && (
          <div className="flex flex-wrap gap-1">
            {Object.keys(CONFIGS).map(cat => {
              if (configs.some(c => c.category === cat)) return null;
              return (
                <button key={cat} onClick={() => addConfig(cat)}
                  className="flex items-center gap-1 px-2 py-1.5 text-[7px] font-mono border border-white/8 bg-white/2 hover:border-white/15 transition-all"
                  style={{ clipPath: clip(4) }}>
                  <Plus className="h-3 w-3" />
                  {cat.toUpperCase()}
                </button>
              );
            })}
          </div>
        )}

        {/* Total */}
        <div className="pt-2 border-t border-white/4">
          <div className="text-[7px] font-mono text-white/20 mb-2">Toplam Fiyat</div>
          <div className="text-2xl font-black font-mono mb-3" style={{ color: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
            {totalPrice.toLocaleString("tr-TR")}₺
          </div>
          <button className="w-full py-2.5 text-[9px] font-black uppercase text-black flex items-center justify-center gap-2"
            style={{ clipPath: clip(6), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
            <ShoppingCart className="h-3.5 w-3.5" />
            Sepete Ekle
          </button>
        </div>
      </div>
    </div>
  );
}
