import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  useGetFeaturedProducts,
  useGetNewArrivals,
  useGetPopularProducts,
  useGetReadySystems,
  useGetStoreSummary,
  useListCategories,
  useGetProduct,
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { HeroBanner } from "@/components/HeroBanner";
import { FlashDeal } from "@/components/FlashDeal";
import { LeftSidebar } from "@/components/LeftSidebar";
import { CampaignBanners } from "@/components/CampaignBanners";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Zap, ShieldCheck, Truck, Cpu, Star, Layers, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { getRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { BrandShowcase } from "@/components/BrandShowcase";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ScrollTicker } from "@/components/ScrollTicker";

function RecentlyViewedCard({ id }: { id: number }) {
  const { data: product } = useGetProduct(id, { query: { enabled: !!id } });
  if (!product) return null;
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
  return (
    <Link href={`/products/${product.id}`}>
      <div className="group flex items-center gap-3 p-3 bg-[#0d0d0d] border border-white/8 hover:border-primary/40 transition-all cursor-pointer"
        style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
        <div className="w-12 h-12 bg-black/50 flex items-center justify-center shrink-0">
          <img src={product.imageUrl} alt={product.name} className="max-h-full max-w-full object-contain p-1" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[9px] font-mono text-white/30 uppercase">{product.brand}</div>
          <div className="text-xs font-bold text-white/70 group-hover:text-white transition-colors line-clamp-1"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="font-mono font-black text-xs text-primary">{product.price.toLocaleString("tr-TR")} ₺</span>
            {discount > 0 && <span className="text-[9px] bg-secondary text-white px-1 font-black">%{discount}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}

function SectionSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array(count)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="flex flex-col space-y-3">
            <Skeleton className="h-[220px] w-full rounded-xl bg-card" />
            <Skeleton className="h-4 w-[80%] bg-card" />
            <Skeleton className="h-4 w-[60%] bg-card" />
          </div>
        ))}
    </div>
  );
}

const brandLogos = [
  { name: "NVIDIA", color: "text-green-400" },
  { name: "AMD", color: "text-red-400" },
  { name: "Intel", color: "text-blue-400" },
  { name: "ASUS ROG", color: "text-red-500" },
  { name: "MSI", color: "text-red-400" },
  { name: "Corsair", color: "text-yellow-400" },
  { name: "Samsung", color: "text-blue-300" },
  { name: "Gigabyte", color: "text-blue-500" },
];

export function Home() {
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: newArrivals, isLoading: newLoading } = useGetNewArrivals();
  const { data: popularProducts, isLoading: popularLoading } = useGetPopularProducts();
  const { data: readySystems, isLoading: systemsLoading } = useGetReadySystems();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { data: summary } = useGetStoreSummary();
  const [recentIds, setRecentIds] = useState<number[]>([]);
  useEffect(() => { setRecentIds(getRecentlyViewed()); }, []);

  return (
    <div className="flex flex-col min-h-screen">

      {/* ── Trust bar ── */}
      <div className="bg-primary/5 border-b border-primary/10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-2 gap-4 overflow-x-auto scrollbar-none">
            {[
              { icon: Truck, label: "Ücretsiz Kargo", sub: "500₺ üzeri" },
              { icon: ShieldCheck, label: "Güvenli Ödeme", sub: "256-bit SSL" },
              { icon: Star, label: "Garantili Ürün", sub: "Resmi distribütör" },
              { icon: Zap, label: "Hızlı Teslimat", sub: "Aynı gün kargo" },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-2 shrink-0">
                <Icon className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <span className="text-xs font-semibold text-foreground">{label}</span>
                  <span className="text-xs text-muted-foreground ml-1">— {sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main content: sidebar + hero ── */}
      <div className="container mx-auto px-4 pt-4 pb-2">
        <div className="flex gap-4 items-start">
          {/* Left sidebar */}
          <LeftSidebar />

          {/* Hero + flash deal */}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            <div className="flex gap-4 items-stretch">
              {/* Hero banner */}
              <div className="flex-1 min-w-0">
                <HeroBanner />
              </div>
              {/* Flash deal */}
              <div className="w-[220px] shrink-0 hidden xl:block">
                <FlashDeal />
              </div>
            </div>

            {/* Campaign banners */}
            <CampaignBanners />
          </div>
        </div>
      </div>

      {/* ── Brand logos strip ── */}
      <div className="container mx-auto px-4 py-6">
        <div className="bg-card/40 border border-border/30 rounded-xl px-6 py-4">
          <div className="flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest shrink-0">
              Markalar
            </span>
            {brandLogos.map((b) => (
              <Link key={b.name} href={`/products?brand=${encodeURIComponent(b.name.split(" ")[0])}`}>
                <span
                  key={b.name}
                  className={`font-mono font-black text-sm shrink-0 cursor-pointer hover:brightness-150 transition-all ${b.color} opacity-60 hover:opacity-100`}
                >
                  {b.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── OEM Packages banner ── */}
      <section className="container mx-auto px-4 pb-8">
        <Link href="/products">
          <div className="relative overflow-hidden border border-primary/15 hover:border-primary/35 transition-colors group cursor-pointer"
            style={{
              clipPath: "polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px))",
              background: "linear-gradient(135deg, #090909 0%, #0d130d 50%, #080808 100%)",
            }}>
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: "linear-gradient(rgba(0,255,65,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.025) 1px, transparent 1px)",
                backgroundSize: "30px 30px",
              }}
            />
            <div className="absolute top-0 right-[14px] w-[14px] h-[14px] border-t-2 border-r-2 border-primary/30 pointer-events-none" />
            <div className="absolute bottom-0 left-[14px] w-[14px] h-[14px] border-b-2 border-l-2 border-primary/15 pointer-events-none" />
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
            <div className="relative flex items-center justify-between p-6">
              <div className="space-y-1.5">
                <div className="text-[8px] font-mono font-black text-primary/50 uppercase tracking-[0.3em]">/// KURUMSAL ÇÖZÜMLER</div>
                <h3 className="text-xl font-mono font-black text-white">Toplu Sipariş & OEM Paketler</h3>
                <p className="text-sm text-white/30 max-w-lg leading-relaxed">
                  Şirketiniz için donanım altyapısı kurun — özel fiyat, öncelikli teslimat ve 3 yıl garanti.
                </p>
                <div className="flex items-center gap-4 pt-1">
                  {["Özel Fiyat", "Öncelikli Teslimat", "3 Yıl Garanti", "Teknik Destek"].map(f => (
                    <div key={f} className="flex items-center gap-1 text-[9px] font-mono text-primary/50">
                      <span className="text-primary">✓</span> {f}
                    </div>
                  ))}
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2 px-4 py-2 border border-primary/30 bg-primary/6 group-hover:bg-primary/12 transition-colors"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                <span className="font-mono font-black text-sm text-primary hidden md:block">Teklif Al</span>
                <ArrowRight className="h-4 w-4 text-primary group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* ── Scrolling ticker ── */}
      <ScrollTicker
        prefix="⚡"
        items={[
          { label: "RTX 4090 — Son 3 Adet", value: "54.999 ₺", color: "rgba(0,255,65,0.7)" },
          { label: "Ryzen 9 7950X3D — Stokta", value: "24.999 ₺", color: "rgba(255,255,255,0.4)" },
          { label: "ASUS ROG Maximus Z790 — İndirimde", value: "17.999 ₺", color: "rgba(255,255,255,0.4)" },
          { label: "Corsair H150i Elite 360mm — Yeni", value: "8.999 ₺", color: "rgba(0,200,255,0.6)" },
          { label: "G.Skill Trident Z5 DDR5 64GB", value: "7.499 ₺", color: "rgba(255,255,255,0.4)" },
          { label: "TEKDEN10 — %10 İndirim Kuponu", value: "AKTIF", color: "rgba(0,255,65,0.6)" },
          { label: "Ücretsiz Kargo — 500₺ üzeri tüm siparişler", color: "rgba(255,255,255,0.3)" },
        ]}
      />

      {/* ── Categories Grid ── */}
      <section className="container mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-mono font-black tracking-tight flex items-center gap-2">
            <span className="w-1 h-6 bg-primary rounded-full inline-block" />
            KATEGORİLER
          </h2>
          <Link href="/categories">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
              Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {categoriesLoading ? (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full bg-card rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {categories?.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`}>
                <Card className="overflow-hidden bg-card/50 hover:bg-card border-border/40 hover:border-primary/40 transition-all group cursor-pointer h-full">
                  <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2 h-full relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/8 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center border border-primary/20 group-hover:border-primary group-hover:shadow-[0_0_12px_rgba(0,255,65,0.25)] transition-all z-10">
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="w-7 h-7 object-contain"
                        />
                      ) : (
                        <Cpu className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div className="z-10">
                      <h3 className="font-bold text-xs group-hover:text-primary transition-colors leading-tight">
                        {category.name}
                      </h3>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {category.productCount} ürün
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ── Featured Products ── */}
      <section className="py-10 bg-card/20 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-mono font-black tracking-tight flex items-center gap-2">
              <span className="w-1 h-6 bg-primary rounded-full" />
              ÖNE ÇIKANLAR
            </h2>
            <Link href="/products?featured=true">
              <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
                Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {featuredLoading ? (
            <SectionSkeleton />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {featuredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <section className="py-10 container mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-mono font-black tracking-tight flex items-center gap-2">
            <span className="w-1 h-6 bg-secondary rounded-full" />
            YENİ GELENLER
          </h2>
          <Link href="/products?newArrival=true">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
              Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {newLoading ? (
          <SectionSkeleton />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {newArrivals?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ── Popular Products ── */}
      <section className="py-10 bg-card/10 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-mono font-black tracking-tight flex items-center gap-2">
              <span className="w-1 h-6 bg-orange-500 rounded-full" />
              POPÜLER ÜRÜNLER
            </h2>
          </div>
          {popularLoading ? (
            <SectionSkeleton />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {popularProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Live Stats Banner ── */}
      <section className="py-6 border-y border-white/6 bg-[#080808]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-white/6">
            {[
              { label: "Mutlu Müşteri", value: summary?.totalProducts ? 12847 + summary.totalProducts * 100 : 12847, suffix: "+", color: "#00ff41" },
              { label: "Ürün Çeşidi", value: summary?.totalProducts ?? 0, suffix: " SKU", color: "#00d4ff" },
              { label: "Toplam Stok", value: summary?.totalStock ?? 0, suffix: " adet", color: "#f59e0b" },
              { label: "Yıldızlı Yorum", value: 4820, suffix: "+", color: "#00ff41" },
            ].map(({ label, value, suffix, color }) => (
              <div key={label} className="px-6 py-4 text-center group">
                <div className="font-mono font-black text-2xl transition-all" style={{ color, textShadow: `0 0 16px ${color}40` }}>
                  <AnimatedCounter value={value} />{suffix}
                </div>
                <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Ready Systems ── */}
      <section className="py-10 container mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-2xl font-mono font-black tracking-tight flex items-center gap-2">
              <span className="w-1 h-6 bg-secondary rounded-full" />
              HAZIR SİSTEMLER
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Test edilmiş · Dengeli · Garantili — Fişe tak, oyna.
            </p>
          </div>
          <Link href="/products?category=hazir-sistemler">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
              Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {systemsLoading ? (
          <SectionSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {readySystems?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ── Build Your PC Banner ── */}
      <section className="container mx-auto px-4 pb-8">
        <Link href="/build">
          <motion.div
            whileHover={{ scale: 1.005 }}
            transition={{ duration: 0.2 }}
            className="relative overflow-hidden cursor-pointer border border-primary/25 hover:border-primary/50 transition-colors"
            style={{
              clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))",
              background: "linear-gradient(135deg, #080808 0%, #0a120a 50%, #080808 100%)",
            }}
          >
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: "linear-gradient(rgba(0,255,65,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.03) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            {/* Glow accent */}
            <div className="absolute -left-20 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
            <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-secondary/8 blur-3xl pointer-events-none" />

            {/* Corner accents */}
            <div className="absolute top-0 right-[16px] w-[16px] h-[16px] border-t-[2px] border-r-[2px] border-primary/50 pointer-events-none" />
            <div className="absolute bottom-0 left-[16px] w-[16px] h-[16px] border-b-[2px] border-l-[2px] border-primary/30 pointer-events-none" />

            <div className="relative flex items-center justify-between gap-6 p-6">
              <div className="flex items-center gap-5">
                <div className="p-4 border border-primary/30 bg-primary/8 shrink-0"
                  style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                  <Layers className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <div className="text-[10px] font-mono font-black text-primary/60 uppercase tracking-widest mb-1">
                    /// YENİ ÖZELLİK
                  </div>
                  <h3 className="font-mono font-black text-xl tracking-wider text-white">PC YAPILANDIRICI</h3>
                  <p className="text-xs text-white/35 mt-1 max-w-md">
                    Adım adım parça seç, uyumluluk kontrolü yap, toplam maliyeti gör — tamamla ve direkt sepete ekle.
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2 px-5 py-2.5 border border-primary/40 bg-primary/8 hover:bg-primary/15 transition-colors"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                <span className="font-mono font-black text-sm text-primary">Sistemi Kur</span>
                <ArrowRight className="h-4 w-4 text-primary" />
              </div>
            </div>
          </motion.div>
        </Link>
      </section>

      {/* ── Brand Showcase ── */}
      <BrandShowcase />

      {/* ── Recently Viewed ── */}
      {recentIds.length > 0 && (
        <section className="container mx-auto px-4 pb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[10px] font-mono font-black text-white/25 uppercase tracking-widest">
              /// SON GÖRÜNTÜLENENLER
            </span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {recentIds.map((id) => (
              <RecentlyViewedCard key={id} id={id} />
            ))}
          </div>
        </section>
      )}

      {/* ── Stats ── */}
      {summary && (
        <section className="py-12 border-t border-white/6 relative overflow-hidden">
          {/* Background grid */}
          <div className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "linear-gradient(rgba(0,255,65,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.025) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }} />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/3 via-transparent to-transparent pointer-events-none" />

          <div className="container mx-auto px-4 relative">
            <p className="text-center text-[9px] font-mono font-black text-white/15 uppercase tracking-widest mb-8">
              /// TEKDEN GAMING — SAYILARLA
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                {
                  target: summary.totalProducts, suffix: "+", label: "Donanım Çeşidi",
                  sub: "GPU, CPU, RAM ve daha fazlası", color: "#00ff41", borderColor: "rgba(0,255,65,0.2)",
                },
                {
                  target: summary.brandCount, suffix: "+", label: "Dünya Markası",
                  sub: "NVIDIA, AMD, ASUS, Corsair...", color: "hsl(5 100% 55%)", borderColor: "rgba(255,60,0,0.2)",
                },
                {
                  target: 10000, suffix: "+", label: "Mutlu Müşteri",
                  sub: "4.9/5 ortalama değerlendirme", color: "#f59e0b", borderColor: "rgba(245,158,11,0.2)",
                },
                {
                  target: 99, suffix: "%", label: "Müşteri Memnuniyeti",
                  sub: "14 gün iade garantisi", color: "#00ff41", borderColor: "rgba(0,255,65,0.2)",
                },
              ].map(({ target, suffix, label, sub, color, borderColor }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="relative p-5 border text-center"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
                    borderColor,
                    background: `${borderColor.replace("0.2)", "0.04)")}`,
                  }}
                >
                  <div className="absolute top-0 right-[10px] w-[10px] h-[10px] border-t border-r pointer-events-none" style={{ borderColor }} />
                  <div className="text-4xl font-mono font-black mb-1" style={{ color, textShadow: `0 0 20px ${color}40` }}>
                    <AnimatedCounter target={target} suffix={suffix} duration={1600} />
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-0.5">{label}</div>
                  <div className="text-[9px] text-white/20">{sub}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
