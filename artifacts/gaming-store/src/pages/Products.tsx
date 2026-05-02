import { useState } from "react";
import { useLocation } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Products() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [isReadySystem, setIsReadySystem] = useState(searchParams.get("isReadySystem") === "true");
  const [newArrival, setNewArrival] = useState(searchParams.get("newArrival") === "true");
  const [featured, setFeatured] = useState(searchParams.get("featured") === "true");
  const [sort, setSort] = useState<any>(searchParams.get("sort") || "popular");
  
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const { data: categories } = useListCategories();
  
  const { data: productData, isLoading } = useListProducts({
    search: search || undefined,
    category: category || undefined,
    isReadySystem: isReadySystem || undefined,
    newArrival: newArrival || undefined,
    featured: featured || undefined,
    sort: sort,
    limit: 50
  } as any); // Type cast due to some API schema mismatch with generated hook

  const activeFiltersCount = [category, isReadySystem, newArrival, featured].filter(Boolean).length;

  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setIsReadySystem(false);
    setNewArrival(false);
    setFeatured(false);
    setSort("popular");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row items-baseline justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-mono font-bold tracking-tight">TÜM ÜRÜNLER</h1>
          {productData && !isLoading && (
            <p className="text-muted-foreground mt-1">{productData.total} ürün bulundu</p>
          )}
        </div>
        
        <div className="flex w-full md:w-auto items-center space-x-2">
          <div className="relative flex-1 md:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Ürün ara..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card border-border focus-visible:ring-primary"
            />
          </div>
          
          <Button 
            variant="outline" 
            size="icon" 
            className="md:hidden border-border bg-card"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
          >
            <Filter className="h-4 w-4" />
            {activeFiltersCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className={`w-full md:w-64 flex-shrink-0 ${showMobileFilters ? "block" : "hidden md:block"}`}>
          <div className="sticky top-24 space-y-8 bg-card/50 p-6 rounded-xl border border-border/50">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold font-mono text-lg flex items-center">
                <Filter className="w-4 h-4 mr-2 text-primary" /> FİLTRELER
              </h2>
              {activeFiltersCount > 0 && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters} className="h-8 px-2 text-xs text-muted-foreground hover:text-primary">
                  Temizle <X className="w-3 h-3 ml-1" />
                </Button>
              )}
            </div>
            
            <div className="space-y-4">
              <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Kategori</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="cat-all" 
                    checked={category === ""} 
                    onCheckedChange={() => setCategory("")} 
                  />
                  <label htmlFor="cat-all" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                    Tümü
                  </label>
                </div>
                {categories?.map((cat) => (
                  <div key={cat.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`cat-${cat.slug}`} 
                      checked={category === cat.slug}
                      onCheckedChange={() => setCategory(category === cat.slug ? "" : cat.slug)}
                    />
                    <label htmlFor={`cat-${cat.slug}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                      {cat.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Özel Filtreler</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="filter-ready" 
                    checked={isReadySystem} 
                    onCheckedChange={(c) => setIsReadySystem(!!c)} 
                  />
                  <label htmlFor="filter-ready" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                    Hazır Sistemler
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="filter-new" 
                    checked={newArrival} 
                    onCheckedChange={(c) => setNewArrival(!!c)} 
                  />
                  <label htmlFor="filter-new" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                    Yeni Ürünler
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="filter-featured" 
                    checked={featured} 
                    onCheckedChange={(c) => setFeatured(!!c)} 
                  />
                  <label htmlFor="filter-featured" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                    Öne Çıkanlar
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Sıralama</Label>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Sıralama seçin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">En Popüler</SelectItem>
                  <SelectItem value="newest">En Yeniler</SelectItem>
                  <SelectItem value="price_asc">Fiyat (Düşükten Yükseğe)</SelectItem>
                  <SelectItem value="price_desc">Fiyat (Yüksekten Düşüğe)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(9).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <Skeleton className="h-[250px] w-full rounded-xl bg-card" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full bg-card" />
                    <Skeleton className="h-4 w-2/3 bg-card" />
                  </div>
                </div>
              ))}
            </div>
          ) : productData?.products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-xl bg-card/20">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">Ürün Bulunamadı</h3>
              <p className="text-muted-foreground max-w-md">
                Aradığınız kriterlere uygun ürün bulunamadı. Lütfen filtreleri değiştirerek tekrar deneyin.
              </p>
              <Button variant="outline" className="mt-6 border-primary/50 text-primary hover:bg-primary/10" onClick={handleClearFilters}>
                Filtreleri Temizle
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {productData?.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
