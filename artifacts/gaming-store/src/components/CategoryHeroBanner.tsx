import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Cpu, Monitor, Zap, HardDrive, Wind, Keyboard } from "lucide-react";

const clip = (s = 12) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const CATEGORIES = [
  {
    title: "Ekran Kartları",
    sub: "RTX 50 & RX 9000",
    icon: Zap,
    href: "/products?category=gpu",
    color: "#00ff41",
    bg: "from-[#0a1a0a] to-[#050505]",
    badge: "HOT",
    count: "87 ürün",
  },
  {
    title: "İşlemciler",
    sub: "Ryzen 9000 & Core Ultra",
    icon: Cpu,
    href: "/products?category=cpu",
    color: "#00c8ff",
    bg: "from-[#0a1020] to-[#050505]",
    badge: "YENİ",
    count: "64 ürün",
  },
  {
    title: "Gaming Monitör",
    sub: "360Hz OLED Paneller",
    icon: Monitor,
    href: "/products?category=monitor",
    color: "#a78bfa",
    bg: "from-[#10081a] to-[#050505]",
    badge: "⚡",
    count: "43 ürün",
  },
  {
    title: "Depolama",
    sub: "NVMe Gen5 & SSD",
    icon: HardDrive,
    href: "/products?category=ssd",
    color: "#fbbf24",
    bg: "from-[#1a1000] to-[#050505]",
    count: "112 ürün",
  },
  {
    title: "Soğutma",
    sub: "AIO & Hava Soğutma",
    icon: Wind,
    href: "/products?category=cooling",
    color: "#34d399",
    bg: "from-[#001a10] to-[#050505]",
    count: "78 ürün",
  },
  {
    title: "Klavye & Fare",
    sub: "Mekanik & Optik",
    icon: Keyboard,
    href: "/products?category=peripheral",
    color: "#f97316",
    bg: "from-[#1a0800] to-[#050505]",
    count: "195 ürün",
  },
];

export function CategoryHeroBanner() {
  return (
    <section className="py-10 border-t border-white/5">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-[0.35em] mb-0.5">/// KATEGORİLER</div>
            <h2 className="font-mono font-black text-xl tracking-wider text-white">DONANIM DÜNYASI</h2>
          </div>
          <Link href="/categories">
            <span className="flex items-center gap-1 text-[9px] font-mono text-white/25 hover:text-primary transition-colors uppercase tracking-wider">
              Tümü <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {CATEGORIES.map((cat, i) => (
            <Link key={cat.title} href={cat.href}>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className={`relative p-4 border border-white/6 bg-gradient-to-b ${cat.bg} overflow-hidden cursor-pointer group hover:border-opacity-40 transition-all`}
                style={{
                  clipPath: clip(10),
                  borderColor: "rgba(255,255,255,0.06)",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${cat.color}35`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)"; }}
              >
                {/* Background glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 50% 100%,${cat.color}06,transparent 70%)` }} />

                {/* Top line */}
                <div className="absolute top-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg,transparent,${cat.color}40,transparent)` }} />

                {cat.badge && (
                  <div className="absolute top-2 right-2 text-[6px] font-mono font-black px-1.5 py-0.5"
                    style={{ background: `${cat.color}20`, color: cat.color, clipPath: clip(3) }}>
                    {cat.badge}
                  </div>
                )}

                <div className="mb-3">
                  <div className="w-9 h-9 flex items-center justify-center border group-hover:scale-110 transition-transform"
                    style={{ clipPath: clip(5), borderColor: `${cat.color}25`, background: `${cat.color}08` }}>
                    <cat.icon className="h-4 w-4" style={{ color: cat.color }} />
                  </div>
                </div>

                <div className="font-black text-sm text-white/70 group-hover:text-white transition-colors leading-tight"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {cat.title}
                </div>
                <div className="text-[8px] font-mono mt-0.5" style={{ color: `${cat.color}60` }}>{cat.sub}</div>
                <div className="text-[7px] font-mono text-white/15 mt-1.5">{cat.count}</div>

                <div className="flex items-center gap-0.5 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[8px] font-mono" style={{ color: cat.color }}>Gözat</span>
                  <ArrowRight className="h-2.5 w-2.5" style={{ color: cat.color }} />
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
