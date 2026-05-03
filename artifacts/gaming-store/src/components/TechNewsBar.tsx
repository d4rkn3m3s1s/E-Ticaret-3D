import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, ChevronRight, X } from "lucide-react";
import { Link } from "wouter";

const NEWS = [
  { text: "🔴 CANLI: RTX 5090 Türkiye fiyatı açıklandı — 89.999₺", href: "/blog" },
  { text: "⚡ AMD Ryzen 9000X3D serisi Haziran'da geliyor", href: "/blog" },
  { text: "🎮 CS2 güncelleme: Yeni harita + silah dengesi", href: "/blog" },
  { text: "🏆 Tekden Gaming — 2025 yılının en iyi donanım mağazası ödülü", href: "/about" },
  { text: "📦 PCIe 5.0 NVMe SSD'ler stokta: 14.000 MB/s hız", href: "/products?category=ssd" },
  { text: "🔥 Intel Core Ultra 200S serisi performans testleri yayında", href: "/blog" },
];

export function TechNewsBar() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => setIdx(i => (i + 1) % NEWS.length), 5000);
    return () => clearInterval(interval);
  }, [visible]);

  if (!visible) return null;

  const news = NEWS[idx];

  return (
    <div className="relative flex items-center gap-0 border-b border-white/5 bg-black/70 backdrop-blur-sm overflow-hidden"
      style={{ height: 32 }}>
      {/* Animated background glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "linear-gradient(90deg,rgba(239,68,68,0.03),transparent 30%)" }} />

      {/* CANLI badge */}
      <div className="flex items-center gap-1.5 px-3 border-r border-white/8 shrink-0 h-full bg-red-500/8">
        <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
        <span className="text-[8px] font-mono font-black text-red-400 uppercase tracking-widest">TEK-NEWS</span>
      </div>

      {/* Scrolling news */}
      <div className="flex-1 overflow-hidden px-4 h-full flex items-center relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-x-4 flex items-center gap-2"
          >
            <Link href={news.href}>
              <span className="text-[10px] font-mono text-white/55 hover:text-white/80 transition-colors cursor-pointer flex items-center gap-1.5">
                {news.text}
                <ChevronRight className="h-2.5 w-2.5 text-white/20" />
              </span>
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots */}
      <div className="flex items-center gap-1 px-3 border-l border-white/8 h-full shrink-0">
        {NEWS.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)}
            className="w-1.5 h-1.5 rounded-full transition-all"
            style={{ background: i === idx ? "#00ff41" : "rgba(255,255,255,0.15)" }} />
        ))}
      </div>

      {/* Close */}
      <button onClick={() => setVisible(false)}
        className="px-2 h-full border-l border-white/8 text-white/15 hover:text-white/40 transition-colors shrink-0">
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
