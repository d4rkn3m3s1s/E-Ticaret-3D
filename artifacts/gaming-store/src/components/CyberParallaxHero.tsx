import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GlitchText } from "@/components/GlitchText";
import { Zap, ArrowRight, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const FEATURED = [
  { id: 1, name: "RTX 5090 Ti", tagline: "Bir Sonraki Seviye", price: 64999, oldPrice: 69999, badge: "YENİ ÇIKIŞ", color: "#00ff41", emoji: "🎮" },
  { id: 2, name: "Razer DeathAdder V3 HyperSpeed", tagline: "8000Hz Polling · 100G Sensor", price: 2999, oldPrice: 4299, badge: "FLASH %30", color: "#ff6b00", emoji: "🖱️" },
  { id: 3, name: "Samsung 990 Pro 4TB", tagline: "PCIe 5.0 · 14.5 GB/s", price: 7499, oldPrice: 8999, badge: "EN ÇOK SATAN", color: "#00d4ff", emoji: "💾" },
];

export function CyberParallaxHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setMouseX((e.clientX - rect.left) / rect.width - 0.5);
      setMouseY((e.clientY - rect.top) / rect.height - 0.5);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setCurrent(c => (c + 1) % FEATURED.length), 5000);
    return () => clearInterval(id);
  }, []);

  const feat = FEATURED[current];
  const discount = Math.round(((feat.oldPrice - feat.price) / feat.oldPrice) * 100);

  return (
    <div ref={containerRef} className="relative overflow-hidden border-b border-white/5 min-h-[320px] flex items-center"
      style={{ background: `radial-gradient(ellipse at 30% 50%, ${feat.color}06 0%, transparent 60%), #040404` }}>

      {/* Animated grid */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(0,255,65,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.8) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          transform: `translate(${mouseX * 8}px, ${mouseY * 8}px)`,
          transition: "transform 0.3s ease",
        }} />

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div key={i} className="absolute w-0.5 h-0.5 rounded-full pointer-events-none"
          style={{ background: feat.color, left: `${15 + i * 14}%`, top: `${20 + (i % 3) * 20}%` }}
          animate={{ y: [0, -20, 0], opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: 2 + i * 0.5, repeat: Infinity, delay: i * 0.4 }} />
      ))}

      <div className="relative container mx-auto px-6 py-10 flex flex-col md:flex-row items-center gap-8">
        {/* Text side */}
        <div className="flex-1">
          {/* Badge */}
          <motion.div key={`badge-${current}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-1.5 border text-[8px] font-black uppercase px-2.5 py-1 mb-4"
            style={{ clipPath: clip(5), borderColor: `${feat.color}40`, background: `${feat.color}10`, color: feat.color }}>
            <Zap className="h-2.5 w-2.5" /> {feat.badge}
          </motion.div>

          {/* Product name */}
          <div className="mb-2">
            <GlitchText text={feat.name}
              className="text-4xl md:text-5xl font-black uppercase tracking-tight block"
              color="rgba(255,255,255,0.85)"
              autoPlay={false} />
          </div>
          <motion.div key={`tagline-${current}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            className="text-[11px] font-mono text-white/30 mb-5 uppercase tracking-widest">
            {feat.tagline}
          </motion.div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 mb-5">
            <motion.div key={`price-${current}`}
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="text-4xl font-black" style={{ color: feat.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
              {feat.price.toLocaleString("tr-TR")} ₺
            </motion.div>
            <div className="text-sm font-mono text-white/20 line-through">{feat.oldPrice.toLocaleString("tr-TR")} ₺</div>
            <div className="text-[9px] font-black border px-2 py-0.5" style={{ color: feat.color, borderColor: `${feat.color}40`, background: `${feat.color}10` }}>
              -%{discount}
            </div>
          </div>

          {/* CTAs */}
          <div className="flex gap-2">
            <Link href={`/products/${feat.id}`}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-6 py-2.5 text-[10px] font-black uppercase tracking-wide text-black"
                style={{ clipPath: clip(6), background: feat.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                <ShoppingCart className="h-3.5 w-3.5" /> Sepete Ekle
              </motion.button>
            </Link>
            <Link href="/products">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-5 py-2.5 text-[10px] font-black uppercase tracking-wide border text-white/50 hover:text-white/80 hover:border-white/20 transition-all"
                style={{ clipPath: clip(6), borderColor: "rgba(255,255,255,0.10)", fontFamily: "'Barlow Condensed',sans-serif" }}>
                İncele <ArrowRight className="h-3.5 w-3.5" />
              </motion.button>
            </Link>
          </div>
        </div>

        {/* Emoji side */}
        <div className="shrink-0 relative flex items-center justify-center w-40 h-40">
          <motion.div key={`emoji-${current}`}
            initial={{ scale: 0.5, opacity: 0, rotateY: 90 }}
            animate={{ scale: 1, opacity: 1, rotateY: 0 }}
            className="text-[100px] select-none"
            style={{ filter: `drop-shadow(0 0 40px ${feat.color}40)` }}>
            {feat.emoji}
          </motion.div>
          {/* Orbit rings */}
          <motion.div className="absolute inset-0 border rounded-full pointer-events-none"
            style={{ borderColor: `${feat.color}15` }}
            animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} />
          <motion.div className="absolute inset-4 border rounded-full pointer-events-none"
            style={{ borderColor: `${feat.color}08` }}
            animate={{ rotate: -360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }} />
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
        {FEATURED.map((f, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className="w-6 h-0.5 transition-all"
            style={{ background: i === current ? feat.color : "rgba(255,255,255,0.15)" }} />
        ))}
      </div>
    </div>
  );
}
