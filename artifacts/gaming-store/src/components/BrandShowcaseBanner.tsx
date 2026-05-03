import { motion } from "framer-motion";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const BRANDS = [
  { name: "ASUS ROG", color: "#ef4444", bg: "#0d0000" },
  { name: "MSI", color: "#e11d48", bg: "#0d0002" },
  { name: "GIGABYTE", color: "#3b82f6", bg: "#00050d" },
  { name: "Corsair", color: "#facc15", bg: "#0d0900" },
  { name: "NVIDIA", color: "#76c442", bg: "#020d00" },
  { name: "AMD", color: "#e62b2b", bg: "#0d0000" },
  { name: "Intel", color: "#00aaff", bg: "#000a0d" },
  { name: "Samsung", color: "#1428a0", bg: "#00000d" },
  { name: "be quiet!", color: "#f97316", bg: "#0d0400" },
  { name: "Noctua", color: "#c2875a", bg: "#0d0500" },
  { name: "G.Skill", color: "#a855f7", bg: "#07000d" },
  { name: "Seagate", color: "#22d3ee", bg: "#000a0d" },
];

export function BrandShowcaseBanner() {
  return (
    <section className="py-8 border-t border-white/5 bg-[#060606] overflow-hidden">
      <div className="container mx-auto px-4 mb-4">
        <div className="text-[8px] font-mono text-white/15 uppercase tracking-widest mb-1">/// MARKALAR</div>
        <h2 className="font-mono font-black text-lg text-white/50 tracking-wider">GÜVEN VERILEN MARKALAR</h2>
      </div>

      {/* Infinite scroll row */}
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(90deg,#060606,transparent)" }} />
        <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(-90deg,#060606,transparent)" }} />

        <div className="flex gap-3 overflow-hidden">
          <motion.div
            className="flex gap-3 shrink-0"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          >
            {[...BRANDS, ...BRANDS].map((brand, i) => (
              <Link key={`${brand.name}-${i}`} href={`/brands/${brand.name.toLowerCase().replace(/\s+/g, "-")}`}>
                <div
                  className="shrink-0 flex items-center justify-center px-6 py-4 border border-white/5 hover:border-white/15 cursor-pointer transition-all group"
                  style={{ clipPath: clip(8), background: brand.bg, minWidth: 140 }}
                >
                  <span className="font-black text-sm whitespace-nowrap transition-colors"
                    style={{
                      fontFamily: "'Barlow Condensed',sans-serif",
                      color: `${brand.color}50`,
                    }}
                    onMouseEnter={e => { (e.target as HTMLElement).style.color = brand.color; }}
                    onMouseLeave={e => { (e.target as HTMLElement).style.color = `${brand.color}50`; }}>
                    {brand.name}
                  </span>
                </div>
              </Link>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
