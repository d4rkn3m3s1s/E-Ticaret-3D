import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useListProducts } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Tag, Zap, Clock, ShoppingCart, Star, ChevronRight, Flame, TrendingDown } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";

function CountdownTimer({ targetHours }: { targetHours: number }) {
  const [secs, setSecs] = useState(targetHours * 3600);
  useEffect(() => {
    const id = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(secs / 3600).toString().padStart(2, "0");
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return (
    <div className="flex items-center gap-1 font-mono font-black">
      {[h, m, s].map((v, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="bg-black/60 border border-white/15 px-2 py-1 text-sm text-white" style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>{v}</span>
          {i < 2 && <span className="text-white/40 text-xs">:</span>}
        </span>
      ))}
    </div>
  );
}

const DEAL_CATEGORIES = [
  { id: "all", label: "Tümü" },
  { id: "flash", label: "⚡ Flash" },
  { id: "bundle", label: "📦 Bundle" },
  { id: "clearance", label: "🔥 Temizlik" },
];

const FEATURED_DEALS = [
  {
    id: 1,
    badge: "FLASH FIRSAT",
    badgeColor: "#ff2200",
    title: "RTX 4090 ile 4K Domin",
    sub: "Sınırlı süre — Yalnızca 3 adet kaldı!",
    discount: 15,
    hoursLeft: 9,
    productCategory: "ekran-kartlari",
  },
  {
    id: 2,
    badge: "BUNDLE DEAL",
    badgeColor: "#00aaff",
    title: "CPU + Anakart Kombo",
    sub: "AMD Ryzen + B650 anakart birlikte alın, %8 ekstra kazan",
    discount: 8,
    hoursLeft: 24,
    productCategory: "islemciler",
  },
  {
    id: 3,
    badge: "SEzon SONU",
    badgeColor: "#ff9900",
    title: "RAM & Depolama Temizlik",
    sub: "Stok bitene kadar — DDR5 setlerde büyük indirim",
    discount: 20,
    hoursLeft: 48,
    productCategory: "ram",
  },
];

export function Deals() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [progress, setProgress] = useState(0);

  const { data: discountedProducts } = useListProducts({ sort: "popular", limit: 16 } as any);
  const { data: popularProducts } = useListProducts({ sort: "popular", limit: 8 } as any);

  const products = discountedProducts?.products?.filter(p => p.originalPrice && p.originalPrice > p.price) ?? [];
  const popular = popularProducts?.products ?? [];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(p => (p >= 100 ? 0 : p + 0.5));
    }, 80);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 border border-secondary/30 bg-secondary/8"
            style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
            <Tag className="h-5 w-5 text-secondary" />
          </div>
          <div>
            <div className="text-[8px] font-mono text-secondary/50 uppercase tracking-[0.3em]">/// KAMPANYALAR</div>
            <h1 className="font-mono font-black text-3xl tracking-wider text-white">FIRSATLAR</h1>
          </div>
        </div>
        <p className="text-sm text-white/35 ml-14">Sınırlı süreli indirimleri, bundle tekliflerini ve sezon kampanyalarını kaçırma.</p>
      </div>

      {/* Live deals ticker */}
      <div className="overflow-hidden border border-primary/15 bg-black/60 mb-8 relative"
        style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
        <div className="flex items-center">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-primary/15 shrink-0 border-r border-primary/20">
            <Zap className="h-3 w-3 text-primary animate-pulse" />
            <span className="text-[9px] font-mono font-black text-primary uppercase tracking-widest">CANLI</span>
          </div>
          <div className="flex-1 overflow-hidden py-2.5 px-4">
            <motion.div
              animate={{ x: [0, -800] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="flex gap-8 whitespace-nowrap text-[10px] font-mono text-white/40"
            >
              {[
                "⚡ RTX 4090 24GB — %15 indirim — Son 3 adet!",
                "🔥 AMD Ryzen 7 7800X3D — %12 indirim — Stoklar tükeniyor!",
                "💥 Corsair H150i Elite — %18 indirim — Bugün son gün!",
                "⚡ ASUS ROG Maximus Z790 — %10 indirim — 48 saat kaldı!",
                "🎯 Ücretsiz kargo — 500₺ üzeri tüm siparişlerde!",
              ].map((t, i) => <span key={i}>{t}</span>)}
              {[
                "⚡ RTX 4090 24GB — %15 indirim — Son 3 adet!",
                "🔥 AMD Ryzen 7 7800X3D — %12 indirim — Stoklar tükeniyor!",
                "💥 Corsair H150i Elite — %18 indirim — Bugün son gün!",
              ].map((t, i) => <span key={"r" + i}>{t}</span>)}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Featured deal banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {FEATURED_DEALS.map((deal, idx) => (
          <motion.div
            key={deal.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="relative overflow-hidden border p-5"
            style={{
              clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))",
              borderColor: `${deal.badgeColor}30`,
              background: `linear-gradient(135deg, ${deal.badgeColor}08 0%, #0a0a0a 100%)`,
            }}
          >
            {/* Corner accent */}
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2" style={{ borderColor: deal.badgeColor }} />
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2" style={{ borderColor: `${deal.badgeColor}50` }} />

            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white mb-3"
              style={{ background: deal.badgeColor, clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              <Flame className="h-2.5 w-2.5" /> {deal.badge}
            </div>

            <h3 className="font-black text-base text-white mb-1"
              style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{deal.title}</h3>
            <p className="text-[10px] text-white/35 mb-4 leading-relaxed">{deal.sub}</p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-3 w-3" style={{ color: deal.badgeColor }} />
                <CountdownTimer targetHours={deal.hoursLeft} />
              </div>
              <div className="text-xl font-mono font-black" style={{ color: deal.badgeColor }}>
                %{deal.discount}
              </div>
            </div>

            <Link href={`/products?category=${deal.productCategory}`}>
              <button className="mt-4 w-full py-2 text-[10px] font-black uppercase tracking-widest text-white/70 border hover:text-white transition-colors flex items-center justify-center gap-1"
                style={{
                  borderColor: `${deal.badgeColor}30`,
                  clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))",
                }}>
                Fırsatı Gör <ChevronRight className="h-3 w-3" />
              </button>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Deals meter */}
      <div className="mb-8 p-4 border border-white/6 bg-[#0a0a0a]"
        style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-3.5 w-3.5 text-secondary" />
            <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">Günlük Fırsat Doluluk Oranı</span>
          </div>
          <span className="text-[10px] font-mono font-black text-secondary">{Math.round(progress)}% dolu</span>
        </div>
        <div className="h-2 bg-white/5 overflow-hidden"
          style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
          <motion.div className="h-full" style={{ width: `${progress}%`, background: "linear-gradient(90deg,#ff2200,#ff9900)", boxShadow: "0 0 8px rgba(255,34,0,0.4)" }} />
        </div>
        <p className="text-[9px] text-white/20 mt-1.5">Fırsatlar talebe göre dolabilir — hızlı ol!</p>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 mb-6">
        {DEAL_CATEGORIES.map(cat => (
          <button key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className="px-4 py-1.5 text-[10px] font-black uppercase tracking-wider border transition-all"
            style={{
              clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))",
              background: activeCategory === cat.id ? "rgba(255,34,0,0.12)" : "transparent",
              borderColor: activeCategory === cat.id ? "rgba(255,34,0,0.5)" : "rgba(255,255,255,0.08)",
              color: activeCategory === cat.id ? "#ff6644" : "rgba(255,255,255,0.3)",
            }}>
            {cat.label}
          </button>
        ))}
        {products.length > 0 && (
          <span className="ml-auto text-[9px] font-mono text-white/25">{products.length} indirimli ürün</span>
        )}
      </div>

      {/* Discounted products grid */}
      {products.length > 0 ? (
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-1.5 border border-secondary/30 bg-secondary/8">
              <Tag className="h-3.5 w-3.5 text-secondary" />
            </div>
            <h2 className="font-mono font-black text-xl tracking-wider">İNDİRİMLİ ÜRÜNLER</h2>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ) : (
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <h2 className="font-mono font-black text-xl tracking-wider">İNDİRİMLİ ÜRÜNLER</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {popular.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Coupon section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        {[
          {
            code: "TEKDEN10",
            desc: "%10 indirim — Tüm ürünlerde geçerli",
            color: "#00ff41",
            expires: "Süresiz",
            icon: Tag,
          },
          {
            code: "GAMER5",
            desc: "%5 ekstra — 2+ ürün alımında geçerli",
            color: "#00aaff",
            expires: "Bu ay geçerli",
            icon: Star,
          },
        ].map(c => {
          const Icon = c.icon;
          return (
            <div key={c.code} className="p-5 border relative overflow-hidden"
              style={{
                clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))",
                borderColor: `${c.color}30`,
                background: `${c.color}06`,
              }}>
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2" style={{ borderColor: c.color }} />
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 border" style={{ borderColor: `${c.color}30`, background: `${c.color}10` }}>
                    <Icon className="h-4 w-4" style={{ color: c.color }} />
                  </div>
                  <div>
                    <div className="font-mono font-black text-lg tracking-widest" style={{ color: c.color }}>{c.code}</div>
                    <div className="text-xs text-white/40 mt-0.5">{c.desc}</div>
                    <div className="text-[9px] font-mono text-white/20 mt-1">{c.expires}</div>
                  </div>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(c.code)}
                  className="shrink-0 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider border hover:opacity-80 transition-opacity"
                  style={{
                    clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                    borderColor: `${c.color}30`,
                    color: c.color,
                  }}>
                  Kopyala
                </button>
              </div>
              <Link href="/cart">
                <div className="mt-4 flex items-center gap-1 text-[9px] font-mono" style={{ color: `${c.color}60` }}>
                  <ShoppingCart className="h-3 w-3" /> Sepete git ve uygula
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Popular picks */}
      {popular.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-5">
            <div className="p-1.5 border border-primary/30 bg-primary/8">
              <Flame className="h-3.5 w-3.5 text-primary" />
            </div>
            <h2 className="font-mono font-black text-xl tracking-wider">ÇOK SATANLAR</h2>
            <div className="flex-1 h-px bg-white/5" />
            <Link href="/products">
              <button className="text-[9px] font-mono text-primary/50 hover:text-primary transition-colors flex items-center gap-1">
                Tümü <ChevronRight className="h-3 w-3" />
              </button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {popular.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
