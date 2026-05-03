import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, Cpu, Heart, Share2, ExternalLink, Zap, Star, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { GamingSetupBuilder } from "@/components/GamingSetupBuilder";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function fmt(n: number) { return n.toLocaleString("tr-TR"); }

const SETUPS = [
  {
    id: 1,
    title: "Ultra Rekabetçi Setup",
    owner: "Mert K.",
    city: "İstanbul",
    likes: 342,
    budget: 85000,
    tags: ["Valorant", "CS2", "240Hz+", "RGB"],
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80",
    components: [
      { type: "CPU", name: "AMD Ryzen 9 7950X3D", price: 23999, href: "/products?category=cpu" },
      { type: "GPU", name: "NVIDIA RTX 4090 24GB", price: 54999, href: "/products?category=gpu" },
      { type: "RAM", name: "Corsair DDR5 64GB 6000MHz", price: 7499, href: "/products?category=ram" },
      { type: "MON", name: "ASUS ROG Swift 360Hz OLED", price: 18999, href: "/products?category=monitor" },
    ],
    rating: 4.9,
    color: "#00ff41",
  },
  {
    id: 2,
    title: "Orta Segment Güç",
    owner: "Elif T.",
    city: "Ankara",
    likes: 218,
    budget: 42000,
    tags: ["Oyun", "Yayın", "1440p", "Denge"],
    image: "https://images.unsplash.com/photo-1593640408182-31c228fa7f5d?w=800&q=80",
    components: [
      { type: "CPU", name: "Intel Core i7-14700K", price: 12999, href: "/products?category=cpu" },
      { type: "GPU", name: "NVIDIA RTX 4070 Ti Super", price: 22999, href: "/products?category=gpu" },
      { type: "RAM", name: "G.Skill DDR5 32GB 5600MHz", price: 3999, href: "/products?category=ram" },
      { type: "MON", name: "LG UltraGear 27GP850-B 180Hz", price: 8499, href: "/products?category=monitor" },
    ],
    rating: 4.7,
    color: "#00aaff",
  },
  {
    id: 3,
    title: "Yayıncı Pro Setup",
    owner: "Burak S.",
    city: "İzmir",
    likes: 489,
    budget: 120000,
    tags: ["Yayın", "4K", "OBS", "Dual PC"],
    image: "https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?w=800&q=80",
    components: [
      { type: "CPU", name: "Intel Core i9-14900K", price: 18999, href: "/products?category=cpu" },
      { type: "GPU", name: "NVIDIA RTX 4090 24GB", price: 54999, href: "/products?category=gpu" },
      { type: "RAM", name: "Corsair Dominator DDR5 128GB", price: 14999, href: "/products?category=ram" },
      { type: "MON", name: "Samsung Odyssey G9 49\"", price: 24999, href: "/products?category=monitor" },
    ],
    rating: 5.0,
    color: "#a78bfa",
  },
  {
    id: 4,
    title: "Bütçe Dostu Starter",
    owner: "Can Y.",
    city: "Bursa",
    likes: 165,
    budget: 22000,
    tags: ["Başlangıç", "FPS", "144Hz", "Verimli"],
    image: "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=800&q=80",
    components: [
      { type: "CPU", name: "AMD Ryzen 5 7600X", price: 5999, href: "/products?category=cpu" },
      { type: "GPU", name: "NVIDIA RTX 4060", price: 10999, href: "/products?category=gpu" },
      { type: "RAM", name: "Kingston DDR5 16GB 4800MHz", price: 1999, href: "/products?category=ram" },
      { type: "MON", name: "AOC 24G2 144Hz IPS", price: 3499, href: "/products?category=monitor" },
    ],
    rating: 4.6,
    color: "#f59e0b",
  },
  {
    id: 5,
    title: "Minimalist Aesthetic",
    owner: "Zeynep A.",
    city: "İstanbul",
    likes: 531,
    budget: 68000,
    tags: ["Estetik", "Beyaz", "Sessiz", "Tasarım"],
    image: "https://images.unsplash.com/photo-1598986646512-9330bcc4c0dc?w=800&q=80",
    components: [
      { type: "CPU", name: "Intel Core i7-14700KF", price: 11999, href: "/products?category=cpu" },
      { type: "GPU", name: "ASUS ROG Strix RTX 4080 White", price: 39999, href: "/products?category=gpu" },
      { type: "RAM", name: "Corsair Vengeance White DDR5 32GB", price: 4499, href: "/products?category=ram" },
      { type: "MON", name: "Dell Alienware AW2723DF 280Hz", price: 14999, href: "/products?category=monitor" },
    ],
    rating: 4.8,
    color: "#c0c0c0",
  },
  {
    id: 6,
    title: "Retro Neon Cyberpunk",
    owner: "Emre D.",
    city: "Adana",
    likes: 677,
    budget: 95000,
    tags: ["RGB", "Neon", "Cyberpunk", "Ekstra Aydınlatma"],
    image: "https://images.unsplash.com/photo-1610465299996-30f240ac2b1c?w=800&q=80",
    components: [
      { type: "CPU", name: "AMD Ryzen 9 7900X3D", price: 17999, href: "/products?category=cpu" },
      { type: "GPU", name: "MSI RTX 4090 Suprim X", price: 57999, href: "/products?category=gpu" },
      { type: "RAM", name: "G.Skill Trident Z5 RGB 64GB", price: 8499, href: "/products?category=ram" },
      { type: "MON", name: "ASUS ROG Swift OLED 240Hz", price: 21999, href: "/products?category=monitor" },
    ],
    rating: 4.9,
    color: "#ef4444",
  },
];

const TAGS_ALL = ["Tümü", "Rekabetçi", "Yayın", "Bütçe Dostu", "Estetik", "RGB"];

export function GamingSetup() {
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [activeTag, setActiveTag] = useState("Tümü");
  const [selected, setSelected] = useState<typeof SETUPS[0] | null>(null);

  const filtered = SETUPS.filter(s =>
    activeTag === "Tümü" ||
    s.tags.some(t => t.toLowerCase().includes(activeTag.toLowerCase()))
  );

  const toggleLike = (id: number) => {
    setLiked(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// KURULUM İLHAMI</div>
        <h1 className="font-mono font-black text-4xl md:text-5xl tracking-wider text-white mb-3">
          GAMİNG <span style={{ color: "#00ff41", textShadow: "0 0 30px rgba(0,255,65,0.4)" }}>SETUP</span> GALERİSİ
        </h1>
        <p className="text-white/35 text-sm max-w-xl mx-auto">
          Gerçek Tekden kullanıcılarının kurulumlarına göz at, ilham al, kendi setupını oluştur.
        </p>
      </motion.div>

      {/* Tag filters */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {TAGS_ALL.map(tag => (
          <button key={tag} onClick={() => setActiveTag(tag)}
            className="px-4 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all"
            style={{
              clipPath: clip(6),
              background: activeTag === tag ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${activeTag === tag ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`,
              color: activeTag === tag ? "#00ff41" : "rgba(255,255,255,0.35)",
            }}>
            {tag}
          </button>
        ))}
      </div>

      {/* Setup grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence>
          {filtered.map((setup, i) => (
            <motion.div
              key={setup.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className="border bg-[#0d0d0d] overflow-hidden cursor-pointer group"
              style={{ clipPath: clip(12), borderColor: "rgba(255,255,255,0.08)" }}
              onClick={() => setSelected(setup)}
            >
              {/* Image */}
              <div className="relative overflow-hidden" style={{ aspectRatio: "16/10" }}>
                <img src={setup.image} alt={setup.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Tags */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                  {setup.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-[7px] font-mono font-black px-2 py-0.5 bg-black/70 border border-white/15 text-white/60">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Budget */}
                <div className="absolute top-3 right-3 font-mono font-black text-xs px-2.5 py-1.5 border"
                  style={{ clipPath: clip(5), background: "rgba(0,0,0,0.75)", borderColor: `${setup.color}40`, color: setup.color }}>
                  {fmt(setup.budget)}₺
                </div>

                {/* Like button */}
                <button className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1.5 border border-white/15 bg-black/70 hover:border-secondary/60 transition-all"
                  style={{ clipPath: clip(5) }}
                  onClick={e => { e.stopPropagation(); toggleLike(setup.id); }}>
                  <Heart className={`h-3 w-3 transition-colors ${liked.has(setup.id) ? "fill-secondary text-secondary" : "text-white/40"}`} />
                  <span className="text-[8px] font-mono text-white/50">{setup.likes + (liked.has(setup.id) ? 1 : 0)}</span>
                </button>
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-black text-sm text-white/90" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{setup.title}</h3>
                    <div className="text-[9px] font-mono text-white/30">{setup.owner} · {setup.city}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span className="text-[10px] font-mono font-black text-amber-400">{setup.rating}</span>
                  </div>
                </div>

                {/* Component mini list */}
                <div className="grid grid-cols-2 gap-1.5 mt-3">
                  {setup.components.slice(0, 2).map(c => (
                    <div key={c.type} className="flex items-center gap-1.5 border border-white/5 px-2 py-1.5 bg-black/30" style={{ clipPath: clip(4) }}>
                      <span className="text-[7px] font-mono text-white/25 w-6 shrink-0">{c.type}</span>
                      <span className="text-[9px] text-white/55 truncate">{c.name.split(" ").slice(0, 3).join(" ")}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                  <span className="text-[9px] font-mono text-primary/50">Detayları Gör</span>
                  <ChevronRight className="h-3 w-3 text-primary/40 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Setup detail modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-2xl w-full border bg-[#0a0a0a] overflow-hidden max-h-[90vh] overflow-y-auto"
              style={{ clipPath: clip(16), borderColor: `${selected.color}30` }}
              onClick={e => e.stopPropagation()}
            >
              <div className="relative">
                <img src={selected.image} alt={selected.title} className="w-full h-48 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <button onClick={() => setSelected(null)}
                  className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/70 border border-white/15 text-white/60 hover:text-white transition-colors"
                  style={{ clipPath: clip(4) }}>✕</button>
                <div className="absolute bottom-4 left-4">
                  <h2 className="font-mono font-black text-xl text-white">{selected.title}</h2>
                  <div className="text-[10px] font-mono text-white/40">{selected.owner} · {selected.city}</div>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex gap-1.5 flex-wrap">
                    {selected.tags.map(t => (
                      <span key={t} className="text-[8px] font-mono px-2 py-0.5 border border-white/10 text-white/40">{t}</span>
                    ))}
                  </div>
                  <div className="font-mono font-black text-lg" style={{ color: selected.color }}>{fmt(selected.budget)}₺</div>
                </div>
                <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-3">// PARÇALAR</div>
                <div className="space-y-2 mb-6">
                  {selected.components.map(c => (
                    <Link key={c.type} href={c.href}>
                      <div className="flex items-center gap-3 border border-white/6 px-4 py-3 bg-black/30 hover:border-primary/30 transition-colors cursor-pointer group"
                        style={{ clipPath: clip(7) }}>
                        <span className="text-[8px] font-mono text-white/25 w-8 shrink-0 uppercase">{c.type}</span>
                        <span className="flex-1 text-sm font-bold text-white/70 group-hover:text-white transition-colors">{c.name}</span>
                        <span className="font-mono font-black text-sm" style={{ color: selected.color }}>{fmt(c.price)}₺</span>
                        <ExternalLink className="h-3 w-3 text-white/20 group-hover:text-primary/60 transition-colors shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Link href="/build" className="flex-1">
                    <button className="w-full py-3 font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-all"
                      style={{ clipPath: clip(8) }}>
                      Bu Setup'ı Konfigüre Et
                    </button>
                  </Link>
                  <button onClick={() => setSelected(null)} className="px-4 py-3 border border-white/10 text-white/40 hover:border-white/20 transition-all text-[10px] font-black uppercase"
                    style={{ clipPath: clip(6) }}>
                    Kapat
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Setup Builder */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-12">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-white/5" />
          <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// İNTERAKTİF SETUP BUILDER</span>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        <GamingSetupBuilder />
      </motion.div>

      {/* CTA */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-center mt-12">
        <p className="text-white/25 text-sm mb-4">Kendi setupını paylaş, toplulukla büyü</p>
        <Link href="/build">
          <button className="px-10 py-3.5 font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-all"
            style={{ clipPath: clip(10), boxShadow: "0 0 20px rgba(0,255,65,0.2)" }}>
            Kendi Setupını Oluştur →
          </button>
        </Link>
      </motion.div>
    </div>
  );
}
