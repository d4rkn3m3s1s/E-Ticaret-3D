import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingCart, Trash2, Share2, Bell } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

interface WishItem {
  id: number;
  name: string;
  price: number;
  oldPrice?: number;
  emoji: string;
  inStock: boolean;
  addedDate: string;
  priceDropped?: boolean;
}

const ITEMS: WishItem[] = [
  { id: 1, name: "RTX 4090 ASUS ROG STRIX 24GB", price: 59999, oldPrice: 69999, emoji: "🎮", inStock: true, addedDate: "1 Nis", priceDropped: true },
  { id: 2, name: "LG 27GR95QE-B 27\" OLED 240Hz", price: 18999, oldPrice: 24999, emoji: "🖥️", inStock: false, addedDate: "15 Nis" },
  { id: 3, name: "Corsair Vengeance DDR5-6000 32GB", price: 4999, emoji: "🧠", inStock: true, addedDate: "2 May" },
  { id: 4, name: "Samsung 990 Pro 4TB NVMe", price: 7499, oldPrice: 8999, emoji: "💾", inStock: true, addedDate: "3 May", priceDropped: false },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberWishlistPanel() {
  const [items, setItems] = useState(ITEMS);
  const [cart, setCart] = useState<Set<number>>(new Set());

  const remove = (id: number) => setItems(prev => prev.filter(i => i.id !== id));
  const addToCart = (id: number) => { setCart(prev => new Set([...prev, id])); };
  const totalValue = items.reduce((s, i) => s + i.price, 0);

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Heart className="h-3.5 w-3.5 text-red-400" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Favorilerim</span>
          <span className="text-[7px] font-mono border border-red-400/30 bg-red-400/8 text-red-400 px-1.5 py-0.5"
            style={{ clipPath: clip(3) }}>{items.length}</span>
        </div>
        <div className="text-[7px] font-mono text-white/20">
          Toplam: <span className="text-primary font-black">{totalValue.toLocaleString("tr-TR")}₺</span>
        </div>
      </div>

      {/* Price drop notice */}
      <AnimatePresence>
        {items.some(i => i.priceDropped) && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            className="mx-3 mt-3 border border-primary/25 bg-primary/5 px-3 py-2" style={{ clipPath: clip(6) }}>
            <div className="text-[7px] font-mono text-primary">
              🔔 {items.filter(i => i.priceDropped).length} ürünün fiyatı düştü!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="divide-y divide-white/4">
        <AnimatePresence>
          {items.map((item, i) => {
            const discount = item.oldPrice ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100) : 0;
            const inCart = cart.has(item.id);
            return (
              <motion.div key={item.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 px-4 py-3 hover:bg-white/1 transition-colors group">

                {/* Product */}
                <div className="text-2xl shrink-0">{item.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Link href={`/products/${item.id}`}>
                      <span className="text-[8px] font-bold text-white/65 hover:text-white/85 cursor-pointer truncate block"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</span>
                    </Link>
                    {item.priceDropped && <span className="text-[5px] font-black text-primary border border-primary/30 bg-primary/8 px-1 py-px shrink-0">↓ FİYAT</span>}
                    {!item.inStock && <span className="text-[5px] font-black text-red-400/70 border border-red-400/20 px-1 py-px shrink-0">STOK YOK</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black font-mono text-primary">{item.price.toLocaleString("tr-TR")}₺</span>
                    {item.oldPrice && <span className="text-[6px] font-mono text-white/20 line-through">{item.oldPrice.toLocaleString("tr-TR")}₺</span>}
                    {discount > 0 && <span className="text-[5px] font-black text-primary border border-primary/20 bg-primary/8 px-1 py-px">-%{discount}</span>}
                    <span className="text-[6px] font-mono text-white/15">{item.addedDate}'de eklendi</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={() => addToCart(item.id)} disabled={!item.inStock}
                    className="p-1.5 border transition-all disabled:opacity-30"
                    style={{ clipPath: clip(4), borderColor: inCart ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)", background: inCart ? "rgba(0,255,65,0.08)" : "transparent" }}>
                    <ShoppingCart className="h-3 w-3" style={{ color: inCart ? "#00ff41" : "rgba(255,255,255,0.25)" }} />
                  </button>
                  <button className="p-1.5 border border-white/8 hover:border-white/20 transition-all" style={{ clipPath: clip(4) }}>
                    <Bell className="h-3 w-3 text-white/20" />
                  </button>
                  <button onClick={() => remove(item.id)} className="p-1.5 border border-white/8 hover:border-red-400/30 hover:bg-red-400/6 transition-all" style={{ clipPath: clip(4) }}>
                    <Trash2 className="h-3 w-3 text-white/20 hover:text-red-400" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {items.length > 0 && (
        <div className="p-3 border-t border-white/5">
          <button className="w-full py-2 text-[9px] font-black uppercase tracking-wide text-black"
            style={{ clipPath: clip(6), background: "#00ff41", fontFamily: "'Barlow Condensed',sans-serif" }}>
            <ShoppingCart className="inline h-3.5 w-3.5 mr-1.5" />
            Tümünü Sepete Ekle
          </button>
        </div>
      )}
    </div>
  );
}
