import { useState } from "react";
import { motion } from "framer-motion";
import { Package, Layers, Lock, Star, Zap } from "lucide-react";

interface InventoryItem {
  id: number;
  name: string;
  type: "skin" | "avatar" | "badge" | "booster" | "chest";
  rarity: "common" | "rare" | "epic" | "legendary";
  quantity: number;
  locked?: boolean;
  emoji: string;
}

const ITEMS: InventoryItem[] = [
  { id: 1, name: "Neon Tekden Skin", type: "skin", rarity: "legendary", quantity: 1, emoji: "🌟" },
  { id: 2, name: "Cyber Avatar", type: "avatar", rarity: "epic", quantity: 1, emoji: "👾" },
  { id: 3, name: "Sadakat Rozeti", type: "badge", rarity: "rare", quantity: 1, emoji: "🏆" },
  { id: 4, name: "2x XP Artırıcı", type: "booster", rarity: "common", quantity: 3, emoji: "⚡" },
  { id: 5, name: "Gizemli Kutu", type: "chest", rarity: "epic", quantity: 2, locked: true, emoji: "🎁" },
  { id: 6, name: "Flash Avatar", type: "avatar", rarity: "rare", quantity: 1, emoji: "💫" },
  { id: 7, name: "Puan Artırıcı", type: "booster", rarity: "common", quantity: 5, emoji: "💎" },
  { id: 8, name: "Efsane Kutu", type: "chest", rarity: "legendary", quantity: 1, locked: true, emoji: "🔮" },
];

const RARITY_COLORS = { common: "#6b7280", rare: "#00d4ff", epic: "#a78bfa", legendary: "#f59e0b" };
const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberInventoryGrid() {
  const [selected, setSelected] = useState<number | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filters = ["all", "skin", "avatar", "badge", "booster", "chest"];
  const filtered = filter === "all" ? ITEMS : ITEMS.filter(i => i.type === filter);
  const selectedItem = ITEMS.find(i => i.id === selected);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Package className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Envanterim</span>
        <span className="ml-auto text-[7px] font-mono text-white/15">{ITEMS.length} eşya</span>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-2 overflow-x-auto border-b border-white/5 scrollbar-none">
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-2.5 py-1 text-[6px] font-black uppercase tracking-widest shrink-0 border transition-all"
            style={{
              clipPath: clip(3),
              borderColor: filter === f ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.06)",
              background: filter === f ? "rgba(0,255,65,0.08)" : "transparent",
              color: filter === f ? "#00ff41" : "rgba(255,255,255,0.2)",
            }}>
            {f === "all" ? "Tümü" : f}
          </button>
        ))}
      </div>

      <div className="p-3">
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {filtered.map((item, i) => {
            const rc = RARITY_COLORS[item.rarity];
            const isSelected = selected === item.id;
            return (
              <motion.div key={item.id}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setSelected(isSelected ? null : item.id)}
                className="relative aspect-square flex flex-col items-center justify-center p-1.5 border cursor-pointer transition-all group"
                style={{
                  clipPath: clip(5),
                  borderColor: isSelected ? `${rc}60` : `${rc}15`,
                  background: isSelected ? `${rc}12` : `${rc}04`,
                }}>

                {item.locked && (
                  <div className="absolute top-1 right-1 z-10">
                    <Lock className="h-2 w-2 text-white/20" />
                  </div>
                )}
                {item.quantity > 1 && (
                  <div className="absolute top-1 left-1 text-[5px] font-black font-mono bg-black/60 px-1 rounded text-white/50">
                    x{item.quantity}
                  </div>
                )}

                <div className="text-xl mb-1" style={{ filter: item.locked ? "grayscale(1)" : undefined }}>
                  {item.emoji}
                </div>

                <div className="text-[5px] font-mono uppercase truncate w-full text-center leading-tight"
                  style={{ color: rc, opacity: 0.7 }}>{item.rarity}</div>

                {/* Rarity glow */}
                {item.rarity === "legendary" && (
                  <motion.div className="absolute inset-0 pointer-events-none"
                    animate={{ opacity: [0.2, 0.6, 0.2] }} transition={{ duration: 2, repeat: Infinity }}
                    style={{ boxShadow: `inset 0 0 8px ${rc}30` }} />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Selected item detail */}
        {selectedItem && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            className="border border-white/8 bg-white/2 p-3" style={{ clipPath: clip(6) }}>
            <div className="flex items-center gap-3">
              <div className="text-2xl">{selectedItem.emoji}</div>
              <div className="flex-1">
                <div className="text-[9px] font-bold text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{selectedItem.name}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[7px] font-mono uppercase" style={{ color: RARITY_COLORS[selectedItem.rarity] }}>{selectedItem.rarity}</span>
                  <span className="text-[6px] font-mono text-white/20 uppercase">{selectedItem.type}</span>
                  <span className="text-[6px] font-mono text-white/15">× {selectedItem.quantity}</span>
                </div>
              </div>
              {!selectedItem.locked && (
                <button className="px-2.5 py-1 text-[7px] font-black uppercase border border-primary/30 bg-primary/8 text-primary hover:bg-primary/15 transition-all"
                  style={{ clipPath: clip(4), fontFamily: "'Barlow Condensed',sans-serif" }}>
                  Kullan
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
