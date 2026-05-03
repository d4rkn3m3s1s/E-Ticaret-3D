import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coins, Gift, Star, Check, Lock } from "lucide-react";

interface ShopItem {
  id: number;
  name: string;
  cost: number;
  type: "discount" | "free" | "upgrade" | "cosmetic";
  emoji: string;
  color: string;
  desc: string;
  unlockAt?: number;
}

const ITEMS: ShopItem[] = [
  { id: 1, name: "%5 Kupon", cost: 200, type: "discount", emoji: "🏷️", color: "#00ff41", desc: "Bir sonraki alışverişte %5 indirim" },
  { id: 2, name: "Ücretsiz Kargo", cost: 350, type: "free", emoji: "📦", color: "#00d4ff", desc: "Sepetinize ücretsiz kargo ekle" },
  { id: 3, name: "%10 Kupon", cost: 750, type: "discount", emoji: "💥", color: "#f59e0b", desc: "Büyük indirim kuponu", unlockAt: 500 },
  { id: 4, name: "Neon Avatar", cost: 1000, type: "cosmetic", emoji: "👾", color: "#a78bfa", desc: "Profil için özel neon avatar", unlockAt: 750 },
  { id: 5, name: "Flash Erken Erişim", cost: 1500, type: "upgrade", emoji: "⚡", color: "#ff6b00", desc: "Flash satışlara 30 dk erken giriş", unlockAt: 1000 },
  { id: 6, name: "VIP Rozeti", cost: 2500, type: "cosmetic", emoji: "👑", color: "#f59e0b", desc: "Profilinde VIP rozeti görüntüle", unlockAt: 2000 },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberPointsShop() {
  const [balance, setBalance] = useState(1240);
  const [purchased, setPurchased] = useState<Set<number>>(new Set());
  const [flash, setFlash] = useState<string | null>(null);

  const buy = (item: ShopItem) => {
    if (balance < item.cost || purchased.has(item.id)) return;
    if (item.unlockAt && balance < item.unlockAt) return;
    setBalance(b => b - item.cost);
    setPurchased(prev => new Set([...prev, item.id]));
    setFlash(`${item.emoji} ${item.name} satın alındı!`);
    setTimeout(() => setFlash(null), 2500);
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Coins className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Puan Marketi</span>
        </div>
        <div className="flex items-center gap-1.5 border border-primary/20 bg-primary/6 px-2.5 py-1"
          style={{ clipPath: clip(4) }}>
          <Star className="h-2.5 w-2.5 text-primary" />
          <span className="text-[9px] font-black font-mono text-primary">{balance.toLocaleString("tr-TR")} TP</span>
        </div>
      </div>

      {/* Flash message */}
      <AnimatePresence>
        {flash && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="mx-4 mt-3 px-3 py-2 border border-primary/30 bg-primary/8 text-[8px] font-mono text-primary text-center"
            style={{ clipPath: clip(6) }}>
            <Check className="inline h-3 w-3 mr-1" />{flash}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-4 grid grid-cols-2 gap-2.5">
        {ITEMS.map((item, i) => {
          const canAfford = balance >= item.cost;
          const isUnlocked = !item.unlockAt || balance >= item.unlockAt;
          const isBought = purchased.has(item.id);
          const isAvailable = canAfford && isUnlocked && !isBought;

          return (
            <motion.div key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06 }}
              className="relative border overflow-hidden"
              style={{
                clipPath: clip(8),
                borderColor: isBought ? `${item.color}50` : isUnlocked ? `${item.color}15` : "rgba(255,255,255,0.04)",
                background: isBought ? `${item.color}08` : "transparent",
                opacity: isUnlocked ? 1 : 0.5,
              }}>
              <div className="p-3">
                <div className="text-2xl mb-2 text-center">{item.emoji}</div>
                <div className="text-[8px] font-black text-white/65 text-center leading-tight mb-1"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</div>
                <div className="text-[6px] font-mono text-white/20 text-center mb-2.5 leading-tight">{item.desc}</div>
                <div className="flex items-center justify-center gap-1 mb-2">
                  <Star className="h-2.5 w-2.5" style={{ color: item.color }} />
                  <span className="text-[9px] font-black font-mono" style={{ color: item.color }}>{item.cost} TP</span>
                </div>
                <button onClick={() => buy(item)} disabled={!isAvailable}
                  className="w-full py-1 text-[7px] font-black uppercase tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    clipPath: clip(4),
                    background: isBought ? `${item.color}20` : isAvailable ? item.color : "rgba(255,255,255,0.06)",
                    color: isBought ? item.color : isAvailable ? "#000" : "rgba(255,255,255,0.2)",
                  }}>
                  {isBought ? "✓ Alındı" : !isUnlocked ? "🔒 Kilitli" : !canAfford ? "Yetersiz TP" : "Satın Al"}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
