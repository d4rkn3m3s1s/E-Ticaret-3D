import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layers, ThumbsUp, Eye, Share2, ChevronRight, Copy, Check } from "lucide-react";

interface BuildPart {
  category: string;
  name: string;
  price: number;
  emoji: string;
}

interface Build {
  id: string;
  name: string;
  author: string;
  avatar: string;
  purpose: string;
  totalPrice: number;
  likes: number;
  views: number;
  color: string;
  parts: BuildPart[];
  badge: string;
}

const BUILDS: Build[] = [
  {
    id: "b1",
    name: "4K Oyun Canavarı",
    author: "TechMaster_TR",
    avatar: "🐉",
    purpose: "4K Oyun / İçerik Üretimi",
    totalPrice: 89999,
    likes: 1284,
    views: 45820,
    color: "#00ff41",
    badge: "Editör Seçimi",
    parts: [
      { category: "CPU", name: "Ryzen 9 7950X3D", price: 28999, emoji: "🧠" },
      { category: "GPU", name: "RTX 4090 ROG STRIX", price: 59999, emoji: "🎮" },
      { category: "RAM", name: "64GB DDR5-6400", price: 8999, emoji: "⚡" },
      { category: "SSD", name: "Samsung 990 Pro 2TB", price: 4999, emoji: "💾" },
    ],
  },
  {
    id: "b2",
    name: "Bütçe Dostu 1080p",
    author: "BudgetGamer",
    avatar: "💎",
    purpose: "1080p@144Hz Oyun",
    totalPrice: 24999,
    likes: 3412,
    views: 128450,
    color: "#00d4ff",
    badge: "Popüler",
    parts: [
      { category: "CPU", name: "Ryzen 5 7600X", price: 8999, emoji: "🧠" },
      { category: "GPU", name: "RX 7700 XT", price: 12999, emoji: "🎮" },
      { category: "RAM", name: "32GB DDR5-5600", price: 3999, emoji: "⚡" },
      { category: "SSD", name: "Kingston NV3 1TB", price: 1499, emoji: "💾" },
    ],
  },
  {
    id: "b3",
    name: "Streaming Station",
    author: "StreamPro_TR",
    avatar: "📡",
    purpose: "1440p Oyun + Yayın",
    totalPrice: 52499,
    likes: 892,
    views: 29140,
    color: "#a78bfa",
    badge: "Trend",
    parts: [
      { category: "CPU", name: "Core i9-14900K", price: 22999, emoji: "🧠" },
      { category: "GPU", name: "RTX 4080 SUPER", price: 44999, emoji: "🎮" },
      { category: "RAM", name: "32GB DDR5-7200", price: 5499, emoji: "⚡" },
      { category: "SSD", name: "WD Black SN850X 2TB", price: 5999, emoji: "💾" },
    ],
  },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberBuildsShowcase() {
  const [active, setActive] = useState(0);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const build = BUILDS[active];

  const toggleLike = (id: string) => setLiked(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const handleCopy = () => { setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <Layers className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Topluluk Yapılandırmaları</span>
        <span className="text-[7px] font-mono text-white/15 ml-auto">{BUILDS.length} yapı</span>
      </div>

      {/* Build tabs */}
      <div className="flex border-b border-white/5 overflow-x-auto">
        {BUILDS.map((b, i) => (
          <button key={b.id} onClick={() => setActive(i)}
            className="flex-1 min-w-0 py-2 px-3 text-left border-r border-white/4 last:border-0 transition-all"
            style={{ background: active === i ? `${b.color}06` : "transparent", borderBottom: active === i ? `2px solid ${b.color}` : "2px solid transparent" }}>
            <div className="text-[8px] font-black truncate"
              style={{ color: active === i ? b.color : "rgba(255,255,255,0.3)", fontFamily: "'Barlow Condensed',sans-serif" }}>
              {b.name}
            </div>
            <div className="text-[6px] font-mono text-white/15 truncate">{b.purpose}</div>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={build.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="p-4 space-y-3">

          {/* Author + badge */}
          <div className="flex items-center gap-3">
            <div className="text-2xl">{build.avatar}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-white/60">{build.author}</span>
                <span className="text-[6px] font-black border px-1.5 py-0.5"
                  style={{ clipPath: clip(3), color: build.color, borderColor: `${build.color}40`, background: `${build.color}10`, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {build.badge}
                </span>
              </div>
              <div className="text-[7px] font-mono text-white/25">{build.purpose}</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-black" style={{ color: build.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                {build.totalPrice.toLocaleString("tr-TR")}₺
              </div>
              <div className="text-[6px] font-mono text-white/15">toplam bütçe</div>
            </div>
          </div>

          {/* Parts list */}
          <div className="space-y-1.5">
            {build.parts.map((part, i) => (
              <motion.div key={part.name}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center gap-2 p-2 border border-white/4 bg-white/1"
                style={{ clipPath: clip(6) }}>
                <div className="text-sm">{part.emoji}</div>
                <div className="w-14 text-[6px] font-mono text-white/25 shrink-0">{part.category}</div>
                <div className="flex-1 text-[8px] font-mono text-white/50 truncate">{part.name}</div>
                <div className="text-[8px] font-black font-mono shrink-0" style={{ color: build.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {part.price.toLocaleString("tr-TR")}₺
                </div>
                <ChevronRight className="h-3 w-3 text-white/10 shrink-0" />
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button onClick={() => toggleLike(build.id)}
              className="flex items-center gap-1.5 border px-3 py-1.5 text-[7px] font-mono transition-all"
              style={{ clipPath: clip(5), borderColor: liked.has(build.id) ? `${build.color}40` : "rgba(255,255,255,0.08)", background: liked.has(build.id) ? `${build.color}10` : "transparent", color: liked.has(build.id) ? build.color : "rgba(255,255,255,0.25)" }}>
              <ThumbsUp className="h-3 w-3" />
              {build.likes + (liked.has(build.id) ? 1 : 0)}
            </button>
            <div className="flex items-center gap-1 text-[7px] font-mono text-white/20">
              <Eye className="h-3 w-3" />
              {(build.views / 1000).toFixed(1)}K
            </div>
            <button onClick={handleCopy} className="flex items-center gap-1.5 border border-white/6 bg-white/1 px-3 py-1.5 text-[7px] font-mono text-white/25 hover:border-white/15 transition-all ml-auto"
              style={{ clipPath: clip(5) }}>
              {copied ? <><Check className="h-3 w-3 text-primary" /> Kopyalandı!</> : <><Copy className="h-3 w-3" /> Yapılandırmayı Kopyala</>}
            </button>
            <button className="flex items-center gap-1.5 border border-white/6 bg-white/1 px-3 py-1.5 text-[7px] font-mono text-white/25 hover:border-white/15 transition-all"
              style={{ clipPath: clip(5) }}>
              <Share2 className="h-3 w-3" /> Paylaş
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
