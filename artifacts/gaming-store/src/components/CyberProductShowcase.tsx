import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Heart, Star, Eye, Zap, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { GlitchText } from "@/components/GlitchText";

interface ShowcaseProduct {
  id: number;
  name: string;
  tagline: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  emoji: string;
  color: string;
  badge?: string;
  views: number;
  inStock: boolean;
  features: string[];
}

const PRODUCTS: ShowcaseProduct[] = [
  {
    id: 1, name: "RTX 4090 ASUS ROG STRIX 24GB", tagline: "Oyuncu Sınıfının Zirvesi",
    price: 59999, oldPrice: 69999, rating: 4.9, reviewCount: 847,
    emoji: "🎮", color: "#00ff41", badge: "EN ÇOK SATAN",
    views: 12834, inStock: true,
    features: ["24GB GDDR6X", "2.52 GHz Boost", "PCIe 5.0", "DLSS 3.0"],
  },
  {
    id: 2, name: "Samsung 990 Pro 4TB NVMe Gen5", tagline: "PCIe 5.0 Ultra Hız",
    price: 7499, oldPrice: 8999, rating: 4.8, reviewCount: 512,
    emoji: "💾", color: "#00d4ff", badge: "YENİ",
    views: 8241, inStock: true,
    features: ["14.5 GB/s Okuma", "12.7 GB/s Yazma", "PCIe 5.0 ×4", "1.5M IOPS"],
  },
  {
    id: 3, name: "LG 27GR95QE-B 27\" OLED 240Hz", tagline: "WOLED · 0.03ms GTG",
    price: 18999, oldPrice: 24999, rating: 4.7, reviewCount: 329,
    emoji: "🖥️", color: "#a78bfa", badge: "FLASH -%24",
    views: 6592, inStock: false,
    features: ["2560×1440 WQHD", "240Hz OLED", "G-Sync Compat.", "HDR10"],
  },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberProductShowcase() {
  const [active, setActive] = useState(0);
  const [wishlisted, setWishlisted] = useState<Set<number>>(new Set());
  const product = PRODUCTS[active];
  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(14) }}>
      <div className="h-0.5" style={{ background: `linear-gradient(90deg, ${product.color}60, transparent)` }} />

      <div className="grid grid-cols-1 md:grid-cols-5 min-h-[300px]">
        {/* Sidebar picks */}
        <div className="md:col-span-1 border-r border-white/5 p-2 space-y-1.5">
          {PRODUCTS.map((p, i) => (
            <button key={p.id} onClick={() => setActive(i)}
              className="w-full text-left p-2 border transition-all"
              style={{
                clipPath: clip(5),
                borderColor: active === i ? `${p.color}40` : "rgba(255,255,255,0.05)",
                background: active === i ? `${p.color}08` : "transparent",
              }}>
              <div className="text-lg mb-0.5">{p.emoji}</div>
              <div className="text-[7px] font-bold text-white/50 leading-tight"
                style={{ fontFamily: "'Barlow Condensed',sans-serif", color: active === i ? p.color : undefined }}>
                {p.name.split(" ").slice(0, 2).join(" ")}
              </div>
            </button>
          ))}
        </div>

        {/* Main showcase */}
        <AnimatePresence mode="wait">
          <motion.div key={product.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="md:col-span-4 p-6 flex flex-col justify-between">

            {/* Top */}
            <div>
              {product.badge && (
                <div className="inline-flex items-center gap-1.5 border px-2.5 py-1 text-[7px] font-black uppercase mb-3"
                  style={{ clipPath: clip(4), borderColor: `${product.color}40`, background: `${product.color}10`, color: product.color }}>
                  <Zap className="h-2.5 w-2.5" /> {product.badge}
                </div>
              )}
              <div className="text-4xl mb-3">{product.emoji}</div>
              <GlitchText text={product.name} color="rgba(255,255,255,0.85)"
                className="text-xl md:text-2xl font-black uppercase leading-tight block mb-1" autoPlay={false} />
              <div className="text-[9px] font-mono text-white/30 mb-3">{product.tagline}</div>

              {/* Features */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {product.features.map(f => (
                  <span key={f} className="text-[7px] font-mono border border-white/8 bg-white/2 px-2 py-0.5"
                    style={{ clipPath: clip(3) }}>{f}</span>
                ))}
              </div>

              {/* Rating + views */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                  <span className="text-[9px] font-black font-mono text-white/70">{product.rating}</span>
                  <span className="text-[7px] font-mono text-white/20">({product.reviewCount})</span>
                </div>
                <div className="flex items-center gap-1 text-[7px] font-mono text-white/20">
                  <Eye className="h-2.5 w-2.5" />
                  {product.views.toLocaleString("tr-TR")} görüntüleme
                </div>
                {!product.inStock && <span className="text-[7px] font-mono text-red-400 border border-red-400/30 px-1.5 py-0.5">STOK YOK</span>}
              </div>
            </div>

            {/* Bottom */}
            <div>
              <div className="flex items-baseline gap-2 mb-4">
                <div className="text-3xl font-black" style={{ color: product.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {product.price.toLocaleString("tr-TR")} ₺
                </div>
                {product.oldPrice && (
                  <>
                    <div className="text-sm font-mono text-white/20 line-through">{product.oldPrice.toLocaleString("tr-TR")} ₺</div>
                    <div className="text-[8px] font-black border px-1.5 py-0.5"
                      style={{ color: product.color, borderColor: `${product.color}40`, background: `${product.color}10` }}>
                      -%{discount}
                    </div>
                  </>
                )}
              </div>

              <div className="flex gap-2">
                <Link href={`/products/${product.id}`}>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    disabled={!product.inStock}
                    className="flex items-center gap-2 px-5 py-2.5 text-[9px] font-black uppercase tracking-wide text-black disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ clipPath: clip(6), background: product.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {product.inStock ? "Sepete Ekle" : "Stok Yok"}
                  </motion.button>
                </Link>
                <motion.button whileTap={{ scale: 0.9 }}
                  onClick={() => setWishlisted(prev => { const n = new Set(prev); n.has(product.id) ? n.delete(product.id) : n.add(product.id); return n; })}
                  className="p-2.5 border transition-all"
                  style={{ clipPath: clip(5), borderColor: wishlisted.has(product.id) ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.08)", background: wishlisted.has(product.id) ? "rgba(239,68,68,0.08)" : "transparent" }}>
                  <Heart className="h-4 w-4" style={{ color: wishlisted.has(product.id) ? "#ef4444" : "rgba(255,255,255,0.25)", fill: wishlisted.has(product.id) ? "#ef4444" : "transparent" }} />
                </motion.button>
                <Link href={`/products/${product.id}`}>
                  <button className="p-2.5 border border-white/8 bg-white/2 hover:bg-white/4 transition-all" style={{ clipPath: clip(5) }}>
                    <TrendingUp className="h-4 w-4 text-white/25" />
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
