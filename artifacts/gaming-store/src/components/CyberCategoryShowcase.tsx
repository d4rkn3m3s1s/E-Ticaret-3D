import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

interface Category {
  slug: string;
  label: string;
  sub: string;
  emoji: string;
  count: number;
  color: string;
  featured: string;
}

const CATEGORIES: Category[] = [
  { slug: "ekran-karti", label: "Ekran Kartları", sub: "GPU", emoji: "🎮", count: 247, color: "#00ff41", featured: "RTX 4090 · RX 7900 XTX" },
  { slug: "islemci", label: "İşlemciler", sub: "CPU", emoji: "🧠", count: 189, color: "#00d4ff", featured: "Core i9-14900K · Ryzen 9 7950X" },
  { slug: "ram", label: "Bellekler", sub: "RAM · DDR5", emoji: "💾", count: 134, color: "#a78bfa", featured: "Corsair · G.Skill · Kingston" },
  { slug: "ssd", label: "SSD Diskler", sub: "NVMe · SATA", emoji: "⚡", count: 213, color: "#f59e0b", featured: "Samsung 990 Pro · WD Black SN850X" },
  { slug: "monitor", label: "Monitörler", sub: "4K · OLED · 240Hz", emoji: "🖥️", count: 98, color: "#ff6b00", featured: "LG OLED · Samsung G9" },
  { slug: "mouse", label: "Mouse & Pad", sub: "Gaming", emoji: "🖱️", count: 167, color: "#ef4444", featured: "Razer · Logitech G · SteelSeries" },
];

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberCategoryShowcase() {
  return (
    <section className="py-10 border-t border-white/5 bg-[#040404]">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1">// KATEGORİLER</div>
            <h2 className="text-3xl font-black uppercase" style={{ fontFamily: "'Barlow Condensed',sans-serif", color: "rgba(255,255,255,0.85)" }}>
              Alışverişe Başla
            </h2>
          </div>
          <Link href="/products">
            <motion.button whileHover={{ x: 3 }} className="flex items-center gap-1.5 text-[9px] font-mono text-white/25 hover:text-primary transition-colors">
              Tüm Kategoriler <ArrowRight className="h-3 w-3" />
            </motion.button>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {CATEGORIES.map((cat, i) => (
            <Link key={cat.slug} href={`/products?category=${cat.slug}`}>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="relative group border overflow-hidden cursor-pointer transition-all duration-300 p-4"
                style={{
                  clipPath: clip(10),
                  borderColor: `${cat.color}15`,
                  background: `linear-gradient(135deg, ${cat.color}05 0%, transparent 60%), #070707`,
                }}>

                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 20% 50%, ${cat.color}10 0%, transparent 70%)` }} />

                <div className="flex items-start gap-3 relative z-10">
                  <div className="text-3xl shrink-0 group-hover:scale-110 transition-transform duration-300">{cat.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[7px] font-mono border px-1.5 py-0.5 uppercase"
                        style={{ color: cat.color, borderColor: `${cat.color}30`, background: `${cat.color}08` }}>
                        {cat.sub}
                      </span>
                      <span className="text-[6px] font-mono text-white/15">{cat.count} ürün</span>
                    </div>
                    <div className="text-sm font-black text-white/75 group-hover:text-white/90 transition-colors leading-tight"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{cat.label}</div>
                    <div className="text-[6px] font-mono text-white/20 mt-0.5 truncate">{cat.featured}</div>
                  </div>
                </div>

                {/* Arrow */}
                <motion.div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                  animate={{ x: [0, 3, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                  <ArrowRight className="h-3 w-3" style={{ color: cat.color }} />
                </motion.div>

                {/* Bottom border accent */}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg, ${cat.color}60, transparent)` }} />
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
