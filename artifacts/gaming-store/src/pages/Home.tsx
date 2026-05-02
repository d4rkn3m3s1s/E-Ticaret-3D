import { Link } from "wouter";
import { 
  useGetFeaturedProducts, 
  useGetNewArrivals, 
  useGetPopularProducts, 
  useGetReadySystems,
  useGetStoreSummary,
  useListCategories
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Hero3D } from "@/components/Hero3D";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Zap, ShieldCheck, Truck, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

function SectionSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array(4).fill(0).map((_, i) => (
        <div key={i} className="flex flex-col space-y-3">
          <Skeleton className="h-[250px] w-full rounded-xl bg-card" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px] bg-card" />
            <Skeleton className="h-4 w-[200px] bg-card" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Home() {
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: newArrivals, isLoading: newLoading } = useGetNewArrivals();
  const { data: popularProducts, isLoading: popularLoading } = useGetPopularProducts();
  const { data: readySystems, isLoading: systemsLoading } = useGetReadySystems();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { data: summary } = useGetStoreSummary();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden border-b border-primary/20">
        <Hero3D />
        
        <div className="container relative z-20 mx-auto px-4 flex flex-col items-center text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center rounded-full border border-primary/50 bg-background/50 px-3 py-1 text-sm text-primary backdrop-blur-md"
          >
            <Zap className="mr-2 h-4 w-4" />
            <span>Yeni Nesil Oyuncu Donanımları</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-mono font-black tracking-tight text-white drop-shadow-[0_0_15px_rgba(0,255,65,0.8)]"
          >
            GÜCÜNÜ <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary drop-shadow-none">HİSSET</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="max-w-[600px] text-lg text-muted-foreground"
          >
            En son teknoloji ekran kartları, işlemciler ve hazır sistemlerle rakiplerini geride bırak. Hemen şimdi mükemmel oyun deneyimine adım at.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link href="/products">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-[0_0_20px_rgba(0,255,65,0.4)] px-8 h-14 text-lg">
                Hemen Alışverişe Başla
              </Button>
            </Link>
            <Link href="/products?isReadySystem=true">
              <Button size="lg" variant="outline" className="border-primary/50 hover:bg-primary/10 text-foreground font-bold px-8 h-14 text-lg">
                Hazır Sistemler
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Banner */}
      <section className="border-b border-border bg-card/30">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                <Truck className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-foreground">Hızlı Teslimat</h4>
                <p className="text-sm text-muted-foreground">Aynı gün kargoya teslim</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                <ShieldCheck className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-foreground">Güvenli Alışveriş</h4>
                <p className="text-sm text-muted-foreground">256-bit SSL sertifikası</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                <Cpu className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-foreground">Orijinal Ürün</h4>
                <p className="text-sm text-muted-foreground">Resmi distribütör garantili</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16 container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-mono font-bold tracking-tight">KATEGORİLER</h2>
          <Link href="/categories">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
              Tümünü Gör <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
        
        {categoriesLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full bg-card rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories?.slice(0, 4).map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`}>
                <Card className="overflow-hidden bg-card/50 hover:bg-card border-border/50 hover:border-primary/50 transition-all group cursor-pointer h-full">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4 h-full relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center border border-primary/20 group-hover:border-primary shadow-[0_0_10px_rgba(0,255,65,0)] group-hover:shadow-[0_0_15px_rgba(0,255,65,0.3)] transition-all z-10">
                      {category.imageUrl ? (
                        <img src={category.imageUrl} alt={category.name} className="w-10 h-10 object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                      ) : (
                        <Cpu className="w-8 h-8 text-primary" />
                      )}
                    </div>
                    <div className="z-10">
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{category.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{category.productCount} Ürün</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-card/20 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-mono font-bold tracking-tight">ÖNE ÇIKANLAR</h2>
            <Link href="/products?featured=true">
              <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
                Tümünü Gör <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          {featuredLoading ? <SectionSkeleton /> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16 container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-mono font-bold tracking-tight">YENİ GELENLER</h2>
          <Link href="/products?newArrival=true">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
              Tümünü Gör <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
        
        {newLoading ? <SectionSkeleton /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {newArrivals?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Ready Systems Banner */}
      <section className="py-16 relative overflow-hidden border-y border-secondary/30 bg-background">
        <div className="absolute inset-0 bg-gradient-to-r from-secondary/10 via-background to-secondary/5 z-0" />
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-[url('/images/pc.png')] bg-contain bg-right bg-no-repeat opacity-20 md:opacity-40 z-0" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl space-y-6">
            <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary">Profesyonel Seçim</Badge>
            <h2 className="text-4xl md:text-5xl font-mono font-bold tracking-tight">HAZIR SİSTEMLER</h2>
            <p className="text-lg text-muted-foreground">
              Uzmanlarımız tarafından toplanmış, test edilmiş ve mükemmel uyumla çalışan hazır oyuncu bilgisayarları. Fişe tak, oyuna başla.
            </p>
            <Link href="/products?isReadySystem=true">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold shadow-[0_0_15px_rgba(170,0,255,0.4)] mt-4">
                Sistemleri İncele
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Ready Systems List */}
      <section className="py-16 container mx-auto px-4">
        {systemsLoading ? <SectionSkeleton /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {readySystems?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
      
      {/* Stats/Summary */}
      {summary && (
        <section className="py-12 border-t border-border bg-card/10">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-mono font-bold text-primary mb-2">{summary.totalProducts}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest">Donanım</div>
              </div>
              <div>
                <div className="text-4xl font-mono font-bold text-secondary mb-2">{summary.brandCount}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest">Marka</div>
              </div>
              <div>
                <div className="text-4xl font-mono font-bold text-primary mb-2">{summary.totalCategories}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest">Kategori</div>
              </div>
              <div>
                <div className="text-4xl font-mono font-bold text-secondary mb-2">24/7</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest">Canlı Destek</div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
