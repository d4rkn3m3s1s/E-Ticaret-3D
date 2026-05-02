import { Link } from "wouter";
import { useListCategories } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Cpu, ChevronRight } from "lucide-react";

export function Categories() {
  const { data: categories, isLoading } = useListCategories();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-mono font-black tracking-tight mb-4 text-foreground drop-shadow-[0_0_10px_rgba(0,255,65,0.3)]">
          KATEGORİLER
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Aradığınız donanımı bulmak için kategorilerimize göz atın. En iyi markaların en yeni ürünleri YıldızGaming'de.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-[200px] w-full rounded-2xl bg-card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories?.map((category) => (
            <Link key={category.id} href={`/products?category=${category.slug}`}>
              <Card className="overflow-hidden bg-card/40 hover:bg-card border-border/50 hover:border-primary/50 transition-all duration-300 group cursor-pointer h-[200px] relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <CardContent className="p-0 h-full flex flex-col items-center justify-center text-center relative z-10">
                  <div className="w-20 h-20 mb-4 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center border border-border group-hover:border-primary/50 shadow-[0_0_15px_rgba(0,0,0,0.5)] group-hover:shadow-[0_0_20px_rgba(0,255,65,0.2)] transition-all duration-300 group-hover:scale-110">
                    {category.imageUrl ? (
                      <img src={category.imageUrl} alt={category.name} className="w-12 h-12 object-contain" />
                    ) : (
                      <Cpu className="w-10 h-10 text-primary" />
                    )}
                  </div>
                  
                  <h3 className="font-bold text-xl group-hover:text-primary transition-colors font-mono">{category.name}</h3>
                  <div className="flex items-center text-sm text-muted-foreground mt-2 group-hover:text-foreground transition-colors">
                    {category.productCount} Ürün <ChevronRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
