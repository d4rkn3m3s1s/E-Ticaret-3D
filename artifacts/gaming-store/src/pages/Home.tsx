import { Link } from "wouter";
import {
  useGetFeaturedProducts,
  useGetNewArrivals,
  useGetPopularProducts,
  useGetReadySystems,
  useGetStoreSummary,
  useListCategories,
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { HeroBanner } from "@/components/HeroBanner";
import { FlashDeal } from "@/components/FlashDeal";
import { LeftSidebar } from "@/components/LeftSidebar";
import { CampaignBanners } from "@/components/CampaignBanners";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Zap, ShieldCheck, Truck, Cpu, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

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
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-indigo-900/40 via-card to-purple-900/30 border border-secondary/20 p-6 cursor-pointer hover:border-secondary/40 transition-colors group">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgxNzAsMCwyNTUsMC4wNSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50" />
            <div className="relative flex items-center justify-between">
              <div className="space-y-1">
                <Badge className="bg-secondary/20 text-secondary border-secondary/30 text-[10px] font-mono">
                  OEM PAKETLER
                </Badge>
                <h3 className="text-xl font-mono font-black text-foreground">
                  Kurumsal Donanım Kitleri
                </h3>
                <p className="text-sm text-muted-foreground max-w-lg">
                  Şirketiniz veya kurumunuz için toplu sipariş avantajlarından yararlanın. Özel fiyat ve öncelikli teslimat.
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-2 text-secondary group-hover:translate-x-1 transition-transform">
                <span className="text-sm font-bold hidden md:block">Teklif Al</span>
                <ArrowRight className="h-5 w-5" />
              </div>
            </div>
          </div>
        </Link>
      </section>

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

      {/* ── Stats ── */}
      {summary && (
        <section className="py-10 border-t border-border bg-card/10">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { val: summary.totalProducts + "+", label: "Donanım", color: "text-primary" },
                { val: summary.brandCount + "+", label: "Marka", color: "text-secondary" },
                { val: summary.totalCategories + "+", label: "Kategori", color: "text-orange-400" },
                { val: "7/24", label: "AI Destek", color: "text-primary" },
              ].map(({ val, label, color }) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <div className={`text-4xl font-mono font-black mb-1 ${color}`}>{val}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest">{label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
