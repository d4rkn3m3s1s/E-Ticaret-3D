import { motion } from "framer-motion";
import { Link } from "wouter";

const BRANDS = [
  { name: "ASUS ROG", emoji: "🔴", products: 234, color: "#ef4444", sub: "Gaming Serisi" },
  { name: "CORSAIR", emoji: "⚡", products: 189, color: "#00d4ff", sub: "Periferals & PSU" },
  { name: "NVIDIA", emoji: "🟢", products: 87, color: "#76b900", sub: "GeForce RTX" },
  { name: "AMD", emoji: "🔴", products: 143, color: "#ff6b00", sub: "Radeon & Ryzen" },
  { name: "SAMSUNG", emoji: "💙", products: 312, color: "#1428a0", sub: "SSD & Monitor" },
  { name: "LOGITECH G", emoji: "🔵", products: 156, color: "#00a8e0", sub: "Gaming Peripherals" },
  { name: "STEELSERIES", emoji: "🟠", products: 98, color: "#f59e0b", sub: "Audio & Mouse" },
  { name: "NZXT", emoji: "⬛", products: 67, color: "#a78bfa", sub: "Cases & Cooling" },
];

const clip = (s = 7) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberBrandShowcase() {
  return (
    <section className="py-10 border-t border-white/5 bg-[#040404]">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-6">
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1">// MARKALAR</div>
          <h2 className="text-3xl font-black uppercase" style={{ fontFamily: "'Barlow Condensed',sans-serif", color: "rgba(255,255,255,0.85)" }}>
            Dünyaca Ünlü Markalar
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BRANDS.map((brand, i) => (
            <Link key={brand.name} href={`/products?brand=${brand.name}`}>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="relative group border border-white/5 bg-[#070707] hover:border-white/12 p-4 text-center cursor-pointer transition-all overflow-hidden"
                style={{ clipPath: clip(10) }}>

                {/* BG glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `radial-gradient(circle at 50% 50%, ${brand.color}08, transparent 70%)` }} />

                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-300">{brand.emoji}</div>
                <div className="text-[11px] font-black text-white/70 group-hover:text-white/90 transition-colors"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{brand.name}</div>
                <div className="text-[6px] font-mono text-white/20 mb-2">{brand.sub}</div>
                <div className="text-[7px] font-mono border px-1.5 py-0.5 inline-block"
                  style={{ color: brand.color, borderColor: `${brand.color}30`, background: `${brand.color}08` }}>
                  {brand.products} ürün
                </div>

                {/* Bottom accent */}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg, transparent, ${brand.color}60, transparent)` }} />
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
