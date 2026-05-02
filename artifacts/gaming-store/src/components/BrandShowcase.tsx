import { motion } from "framer-motion";

const BRANDS = [
  { name: "NVIDIA", tagline: "GeForce RTX", color: "#76b900" },
  { name: "AMD", tagline: "Ryzen & Radeon", color: "#ed1c24" },
  { name: "Intel", tagline: "Core Ultra", color: "#0071c5" },
  { name: "ASUS ROG", tagline: "Republic of Gamers", color: "#ff0000" },
  { name: "MSI", tagline: "True Gaming", color: "#ff0000" },
  { name: "Corsair", tagline: "iCUE Ecosystem", color: "#ffdd00" },
  { name: "NZXT", tagline: "Minimize Noise", color: "#f15a22" },
  { name: "G.Skill", tagline: "Trident Z5 DDR5", color: "#00b4ff" },
  { name: "Noctua", tagline: "Premium Cooling", color: "#b87333" },
  { name: "Samsung", tagline: "990 Pro NVMe", color: "#1428a0" },
];

function BrandCard({ brand }: { brand: typeof BRANDS[0] }) {
  return (
    <motion.div
      whileHover={{ scale: 1.04, y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="shrink-0 w-36 group cursor-pointer"
    >
      <div className="border border-white/8 hover:border-opacity-40 transition-all duration-200 p-4 flex flex-col items-center gap-2 bg-[#0d0d0d] hover:bg-[#111] relative overflow-hidden"
        style={{
          clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = brand.color + "50"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; }}
      >
        {/* Brand color glow */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ background: `radial-gradient(ellipse at 50% 100%, ${brand.color}08 0%, transparent 70%)` }} />

        {/* Logo placeholder with initials */}
        <div className="w-12 h-12 flex items-center justify-center font-mono font-black text-xs border"
          style={{
            clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
            background: brand.color + "15",
            borderColor: brand.color + "30",
            color: brand.color,
          }}>
          {brand.name.slice(0, 2)}
        </div>
        <div className="text-center">
          <p className="font-mono font-black text-xs text-white/70 group-hover:text-white transition-colors"
            style={{ letterSpacing: "0.05em" }}>{brand.name}</p>
          <p className="text-[9px] text-white/20 mt-0.5">{brand.tagline}</p>
        </div>
      </div>
    </motion.div>
  );
}

export function BrandShowcase() {
  return (
    <section className="container mx-auto px-4 pb-10">
      <div className="flex items-center gap-3 mb-5">
        <div className="h-px flex-1 bg-white/5" />
        <span className="text-[9px] font-mono font-black text-white/20 uppercase tracking-[0.3em]">/// PARTNER MARKALAR</span>
        <div className="h-px flex-1 bg-white/5" />
      </div>

      {/* Scrollable brand row */}
      <div className="relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(90deg, #080808, transparent)" }} />
        <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(-90deg, #080808, transparent)" }} />

        {/* Auto-scroll marquee via CSS animation */}
        <div className="overflow-hidden">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="flex gap-3"
            style={{ width: "max-content" }}
          >
            {[...BRANDS, ...BRANDS].map((brand, i) => (
              <BrandCard key={i} brand={brand} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
