import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Cpu, Zap, Box, HardDrive, Monitor, Wind, Package, Keyboard, Mouse, Headphones, TrendingUp, Star, Flame } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const CATEGORIES = [
  { label: "İşlemciler", slug: "islemci", icon: Cpu, color: "#00ff41", desc: "AMD & Intel", count: 142 },
  { label: "Ekran Kartları", slug: "ekran-karti", icon: Zap, color: "#00c8ff", desc: "NVIDIA & AMD", count: 89 },
  { label: "Anakartlar", slug: "anakart", icon: Box, color: "#a78bfa", desc: "ATX, mATX, ITX", count: 67 },
  { label: "RAM & Bellek", slug: "ram", icon: Monitor, color: "#fbbf24", desc: "DDR4 & DDR5", count: 115 },
  { label: "SSD & Depolama", slug: "ssd", icon: HardDrive, color: "#34d399", desc: "NVMe & SATA", count: 203 },
  { label: "Güç Kaynakları", slug: "guc-kaynagi", icon: Package, color: "#f97316", desc: "80+ Gold/Platinum", count: 54 },
  { label: "Soğutucular", slug: "sogutucu", icon: Wind, color: "#06b6d4", desc: "Hava & Sıvı Soğutma", count: 78 },
  { label: "Klavyeler", slug: "klavye", icon: Keyboard, color: "#ec4899", desc: "Mekanik & Optik", count: 96 },
  { label: "Fareler", slug: "fare", icon: Mouse, color: "#8b5cf6", desc: "Oyuncu & Ofis", count: 112 },
  { label: "Kulaklıklar", slug: "kulaklik", icon: Headphones, color: "#10b981", desc: "7.1 Surround & Stereo", count: 88 },
];

const FEATURED = [
  { label: "En Çok Satan", icon: TrendingUp, color: "#00ff41", href: "/products?sort=popular" },
  { label: "En Yüksek Puanlı", icon: Star, color: "#fbbf24", href: "/products?sort=rating" },
  { label: "Flash Fırsatlar", icon: Flame, color: "#ff2200", href: "/flash-sales" },
];

interface Props {
  open: boolean;
  onClose?: () => void;
}

export function MegaMenuPanel({ open, onClose }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          onMouseLeave={onClose}
          className="absolute top-full left-0 right-0 z-50 border-b border-white/6 bg-[#090909]/98 backdrop-blur-2xl shadow-2xl"
          style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.95)" }}
        >
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-12 gap-6">
              {/* Categories grid */}
              <div className="col-span-8">
                <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest mb-3">/// KATEGORİLER</div>
                <div className="grid grid-cols-5 gap-2">
                  {CATEGORIES.map((cat, i) => (
                    <Link key={cat.slug} href={`${BASE}/products?category=${cat.slug}`}>
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={onClose}
                        className="group flex flex-col items-start gap-1.5 p-2.5 border border-white/4 bg-white/1 hover:border-white/10 hover:bg-white/2 transition-all cursor-pointer"
                        style={{ clipPath: clip(6) }}
                      >
                        <div className="w-8 h-8 flex items-center justify-center border"
                          style={{ clipPath: clip(4), borderColor: `${cat.color}25`, background: `${cat.color}08` }}>
                          <cat.icon className="h-3.5 w-3.5" style={{ color: cat.color }} />
                        </div>
                        <div>
                          <div className="text-[8px] font-mono font-black text-white/50 group-hover:text-white/70 transition-colors leading-tight">{cat.label}</div>
                          <div className="text-[6px] font-mono text-white/15">{cat.desc}</div>
                        </div>
                        <div className="text-[6px] font-mono px-1.5 py-0.5 border"
                          style={{ clipPath: clip(2), borderColor: `${cat.color}20`, color: cat.color, background: `${cat.color}06` }}>
                          {cat.count} ürün
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Right panel */}
              <div className="col-span-4 space-y-4">
                {/* Featured links */}
                <div>
                  <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest mb-2">/// ÖNE ÇIKAN</div>
                  <div className="space-y-1.5">
                    {FEATURED.map(f => (
                      <Link key={f.label} href={`${BASE}${f.href}`}>
                        <div onClick={onClose}
                          className="flex items-center gap-2.5 p-2.5 border border-white/4 bg-white/1 hover:border-white/10 hover:bg-white/2 transition-all cursor-pointer"
                          style={{ clipPath: clip(6) }}>
                          <f.icon className="h-3.5 w-3.5 shrink-0" style={{ color: f.color }} />
                          <span className="text-[9px] font-mono font-black text-white/40 hover:text-white/60 transition-colors">{f.label}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Promo banner */}
                <div className="relative border border-primary/20 bg-primary/4 p-4 overflow-hidden" style={{ clipPath: clip(10) }}>
                  <div className="absolute inset-0 pointer-events-none"
                    style={{ background: "radial-gradient(ellipse at 100% 0, rgba(0,255,65,0.08) 0%, transparent 60%)" }} />
                  <div className="text-[7px] font-mono text-primary/40 uppercase tracking-widest mb-1">/// BUGÜNKÜ FIRSAT</div>
                  <div className="font-mono font-black text-sm text-white/70 leading-tight mb-1">RTX 4090'da<br /><span className="text-primary text-lg">%15 İndirim</span></div>
                  <div className="text-[7px] font-mono text-white/20">Sadece bugün geçerli</div>
                  <Link href={`${BASE}/flash-sales`}>
                    <div onClick={onClose}
                      className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 bg-primary/80 text-black text-[7px] font-mono font-black uppercase tracking-wider cursor-pointer hover:bg-primary transition-colors"
                      style={{ clipPath: clip(4) }}>
                      İncele →
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
