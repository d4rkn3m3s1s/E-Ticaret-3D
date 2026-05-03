import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 12) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const BANNERS = [
  {
    id: 1,
    label: "YENİ SEZON",
    title: "RTX 5090\nGeliyor",
    sub: "NVIDIA Blackwell mimarisi ile oyun dünyası değişiyor.",
    cta: "Ön Sipariş Ver",
    href: "/products?category=gpu",
    color: "#00ff41",
    accent: "#00c8ff",
    bgGradient: "radial-gradient(ellipse at 70% 50%, #001a00 0%, #000 60%)",
  },
  {
    id: 2,
    label: "KAMPANYA",
    title: "Ryzen 9000\n%25 İndirim",
    sub: "Zen 5 mimarisinin gücünü hissettiren fiyat fırsatı.",
    cta: "Fırsatı Yakala",
    href: "/products?category=cpu",
    color: "#ef4444",
    accent: "#f97316",
    bgGradient: "radial-gradient(ellipse at 70% 50%, #1a0000 0%, #000 60%)",
  },
  {
    id: 3,
    label: "HAZIR SİSTEM",
    title: "Build Pro\nX9 Ultra",
    sub: "Türkiye'nin en güçlü hazır oyun bilgisayarı şimdi stokta.",
    cta: "İncele",
    href: "/ready-systems",
    color: "#a78bfa",
    accent: "#ec4899",
    bgGradient: "radial-gradient(ellipse at 70% 50%, #0d0014 0%, #000 60%)",
  },
];

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function BannerSlider() {
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const banner = BANNERS[idx];

  useEffect(() => {
    const t = setInterval(() => {
      setDir(1);
      setIdx(i => (i + 1) % BANNERS.length);
    }, 6000);
    return () => clearInterval(t);
  }, []);

  function go(next: number) {
    setDir(next > idx ? 1 : -1);
    setIdx(next);
  }

  return (
    <div className="relative h-[340px] md:h-[440px] overflow-hidden border-b border-white/5">
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={banner.id} custom={dir}
          initial={{ opacity: 0, x: dir * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -dir * 60 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0"
          style={{ background: banner.bgGradient }}>
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: `linear-gradient(${banner.color} 1px,transparent 1px),linear-gradient(90deg,${banner.color} 1px,transparent 1px)`, backgroundSize: "50px 50px" }} />

          {/* Corner accent */}
          <div className="absolute top-0 right-0 w-96 h-96 pointer-events-none"
            style={{ background: `radial-gradient(circle at top right, ${banner.accent}08, transparent 70%)` }} />

          <div className="container mx-auto px-6 h-full flex items-center relative z-10">
            <div className="max-w-lg">
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-3 py-1 border mb-4"
                style={{ clipPath: clip(6), borderColor: `${banner.color}30`, background: `${banner.color}08` }}>
                <Zap className="h-2.5 w-2.5" style={{ color: banner.color }} />
                <span className="text-[8px] font-mono font-black uppercase tracking-widest" style={{ color: `${banner.color}80` }}>{banner.label}</span>
              </motion.div>

              <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="font-black text-5xl md:text-6xl whitespace-pre-line leading-none mb-3 text-white"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                {banner.title}
              </motion.h2>

              <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="text-sm text-white/30 font-mono mb-6 leading-relaxed">{banner.sub}</motion.p>

              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <Link href={`${BASE}${banner.href}`}>
                  <button className="px-6 py-2.5 font-mono font-black text-sm uppercase tracking-wider text-black transition-all hover:opacity-90"
                    style={{ clipPath: clip(8), background: banner.color }}>
                    {banner.cta} →
                  </button>
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {BANNERS.map((b, i) => (
          <button key={b.id} onClick={() => go(i)}
            className="w-6 h-1 transition-all"
            style={{ background: i === idx ? banner.color : "rgba(255,255,255,0.15)", clipPath: clip(1) }} />
        ))}
      </div>

      {/* Arrows */}
      <button onClick={() => go((idx - 1 + BANNERS.length) % BANNERS.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 border border-white/10 bg-black/40 hover:bg-black/60 transition-all"
        style={{ clipPath: clip(6) }}>
        <ChevronLeft className="h-4 w-4 text-white/40" />
      </button>
      <button onClick={() => go((idx + 1) % BANNERS.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 border border-white/10 bg-black/40 hover:bg-black/60 transition-all"
        style={{ clipPath: clip(6) }}>
        <ChevronRight className="h-4 w-4 text-white/40" />
      </button>
    </div>
  );
}
