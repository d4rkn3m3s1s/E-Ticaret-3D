import { motion } from "framer-motion";
import { Link } from "wouter";
import { Cpu, Zap, Box, HardDrive, Monitor, Wind, Package, Keyboard, Mouse, Headphones } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const CATEGORIES = [
  { label: "İşlemci", slug: "cpu", icon: Cpu, color: "#00ff41", count: 142, featured: true },
  { label: "Ekran Kartı", slug: "gpu", icon: Zap, color: "#00c8ff", count: 89, featured: true },
  { label: "Anakart", slug: "anakart", icon: Box, color: "#a78bfa", count: 67 },
  { label: "RAM", slug: "ram", icon: Monitor, color: "#fbbf24", count: 115 },
  { label: "SSD", slug: "ssd", icon: HardDrive, color: "#34d399", count: 203 },
  { label: "Güç Kaynağı", slug: "psu", icon: Package, color: "#f97316", count: 54 },
  { label: "Soğutma", slug: "sogutma", icon: Wind, color: "#06b6d4", count: 78 },
  { label: "Klavye", slug: "klavye", icon: Keyboard, color: "#ec4899", count: 96 },
  { label: "Mouse", slug: "fare", icon: Mouse, color: "#8b5cf6", count: 112 },
  { label: "Kulaklık", slug: "kulaklik", icon: Headphones, color: "#10b981", count: 88 },
];

export function CategoryShowcaseGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
      {CATEGORIES.map((cat, i) => (
        <Link key={cat.slug} href={`${BASE}/products?category=${cat.slug}`}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ scale: 1.02 }}
            className="group relative flex flex-col items-center gap-3 p-4 border bg-[#080808] hover:bg-[#0d0d0d] transition-all cursor-pointer overflow-hidden"
            style={{ clipPath: clip(10), borderColor: cat.featured ? `${cat.color}20` : "rgba(255,255,255,0.05)" }}
          >
            {/* BG glow */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{ background: `radial-gradient(ellipse at center, ${cat.color}06 0%, transparent 70%)` }} />
            {/* Top corner accent */}
            {cat.featured && (
              <div className="absolute top-0 right-0 w-8 h-8 opacity-30"
                style={{ background: `linear-gradient(135deg, transparent 50%, ${cat.color})` }} />
            )}
            <div className="w-12 h-12 flex items-center justify-center border transition-all group-hover:scale-110"
              style={{ clipPath: clip(7), borderColor: `${cat.color}25`, background: `${cat.color}08` }}>
              <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
            </div>
            <div className="text-center">
              <div className="font-mono font-black text-[10px] text-white/55 group-hover:text-white/75 transition-colors">{cat.label}</div>
              <div className="text-[7px] font-mono text-white/15 mt-0.5">{cat.count} ürün</div>
            </div>
          </motion.div>
        </Link>
      ))}
    </div>
  );
}
