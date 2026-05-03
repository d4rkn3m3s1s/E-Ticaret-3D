import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Volume2, VolumeX, Heart, ShoppingCart } from "lucide-react";

interface ProductReel {
  id: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
  color: string;
  views: number;
  rating: number;
}

const REELS: ProductReel[] = [
  { id: "1", name: "RTX 4090 ASUS ROG STRIX", price: 59999, category: "Ekran Kartı", emoji: "🎮", color: "#00ff41", views: 12400, rating: 4.9 },
  { id: "2", name: "Ryzen 9 7950X3D", price: 28999, category: "İşlemci", emoji: "⚡", color: "#00d4ff", views: 8700, rating: 4.8 },
  { id: "3", name: "ASUS ROG Swift OLED 27\"", price: 24999, category: "Monitör", emoji: "🖥️", color: "#ec4899", views: 15200, rating: 4.9 },
  { id: "4", name: "Corsair Vengeance DDR5", price: 8999, category: "RAM", emoji: "🧩", color: "#a78bfa", views: 5400, rating: 4.7 },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberProductReels() {
  const [current, setCurrent] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [liked, setLiked] = useState(false);

  const reel = REELS[current];

  return (
    <div className="relative h-96 border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: clip(16) }}>

      {/* Background gradient */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${reel.color}15, transparent)` }} />

      {/* Reel content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-4">{reel.emoji}</div>
          <div className="text-lg font-black mb-2" style={{ color: reel.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
            {reel.name}
          </div>
          <div className="text-[10px] font-mono text-white/30 mb-4">{reel.category}</div>
          <div className="text-2xl font-black font-mono" style={{ color: reel.color }}>
            {reel.price.toLocaleString("tr-TR")}₺
          </div>
        </div>
      </div>

      {/* Left side actions */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-10">
        {/* Like button */}
        <button onClick={() => setLiked(!liked)}
          className="flex items-center gap-1.5 px-3 py-2 border border-white/8 bg-white/2 hover:bg-white/4 transition-all"
          style={{ clipPath: clip(6) }}>
          <Heart className="h-4 w-4" style={{ color: liked ? "#ef4444" : "rgba(255,255,255,0.3)", fill: liked ? "#ef4444" : "none" }} />
          <span className="text-[7px] font-mono text-white/30">{(Math.random() * 5000 | 0)}K</span>
        </button>

        {/* Share button */}
        <button className="flex items-center gap-1.5 px-3 py-2 border border-white/8 bg-white/2 hover:bg-white/4 transition-all"
          style={{ clipPath: clip(6) }}>
          <span className="text-lg">↗</span>
          <span className="text-[7px] font-mono text-white/30">Paylaş</span>
        </button>

        {/* Mute button */}
        <button onClick={() => setIsMuted(!isMuted)}
          className="p-2 border border-white/8 bg-white/2 hover:bg-white/4 transition-all"
          style={{ clipPath: clip(6) }}>
          {isMuted ? <VolumeX className="h-4 w-4 text-white/20" /> : <Volume2 className="h-4 w-4 text-primary" />}
        </button>
      </div>

      {/* Right side — rating & CTA */}
      <div className="absolute right-4 bottom-4 flex flex-col gap-2 z-10">
        <div className="text-right">
          <div className="text-[10px] font-black font-mono text-yellow-400">⭐ {reel.rating}</div>
          <div className="text-[6px] font-mono text-white/20">{reel.views.toLocaleString()}+ görüntüleme</div>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2 text-[8px] font-black uppercase text-black"
          style={{ clipPath: clip(6), background: reel.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
          <ShoppingCart className="h-3 w-3" />
          Satın Al
        </button>
      </div>

      {/* Navigation dots — bottom center */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        {REELS.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className="h-1.5 transition-all"
            style={{ width: current === i ? 24 : 8, clipPath: clip(2), background: current === i ? "#00ff41" : "rgba(255,255,255,0.2)" }} />
        ))}
      </div>

      {/* Up/Down navigation */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
        <button onClick={() => setCurrent(p => (p - 1 + REELS.length) % REELS.length)}
          className="p-1.5 border border-white/8 bg-white/2 hover:bg-white/4 transition-all"
          style={{ clipPath: clip(5) }}>
          <ChevronDown className="h-4 w-4 text-white/30 rotate-180" />
        </button>
        <button onClick={() => setCurrent(p => (p + 1) % REELS.length)}
          className="p-1.5 border border-white/8 bg-white/2 hover:bg-white/4 transition-all"
          style={{ clipPath: clip(5) }}>
          <ChevronDown className="h-4 w-4 text-white/30" />
        </button>
      </div>
    </div>
  );
}
