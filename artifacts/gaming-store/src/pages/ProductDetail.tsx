import { useParams, Link } from "wouter";
import { useGetProduct, useListProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProductCard } from "@/components/ProductCard";
import { ShoppingCart, Star, ShieldCheck, Truck, RotateCcw, Cpu } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useTrackProduct } from "@/hooks/useRecentlyViewed";

export function ProductDetail() {
  const params = useParams();
  const productId = parseInt(params.id || "0", 10);
  useTrackProduct(productId || undefined);
  
  const { data: product, isLoading, error } = useGetProduct(productId, {
    query: { enabled: !!productId }
  });
  
  const { data: relatedProducts } = useListProducts({
    category: product?.categoryName ? product.categoryName.toLowerCase().replace(/ /g, '-') : undefined,
    limit: 4
  } as any, {
    query: { enabled: !!product?.categoryName }
  });

  const [quantity, setQuantity] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const handleAddToCart = () => {
    if (!product) return;
    
    const sessionId = getSessionId();
    
    addToCartMutation.mutate({
      data: {
        sessionId,
        productId: product.id,
        quantity,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        toast({
          title: "Sepete Eklendi",
          description: `${quantity} adet ${product.name} sepetinize eklendi.`,
        });
      },
      onError: () => {
        toast({
          title: "Hata",
          description: "Ürün sepete eklenirken bir hata oluştu.",
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-xl bg-card" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-2/3 bg-card" />
            <Skeleton className="h-6 w-1/3 bg-card" />
            <Skeleton className="h-32 w-full bg-card" />
            <Skeleton className="h-12 w-full bg-card" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Ürün bulunamadı</h2>
        <Link href="/products">
          <Button>Tüm Ürünlere Dön</Button>
        </Link>
      </div>
    );
  }

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center text-sm text-muted-foreground mb-8 font-mono">
        <Link href="/" className="hover:text-primary transition-colors">Anasayfa</Link>
        <span className="mx-2">/</span>
        <Link href="/products" className="hover:text-primary transition-colors">Ürünler</Link>
        <span className="mx-2">/</span>
        <Link href={`/products?category=${product.categoryId}`} className="hover:text-primary transition-colors">
          {product.categoryName}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground truncate max-w-[200px] md:max-w-none">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Product Image */}
        <div className="relative bg-card/30 border border-border/50 rounded-2xl p-8 flex items-center justify-center overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent opacity-50" />
          
          {product.newArrival && (
            <Badge className="absolute top-4 left-4 bg-secondary text-secondary-foreground text-sm py-1 px-3 z-10 border-none">
              YENİ
            </Badge>
          )}
          {discountPercentage > 0 && (
            <Badge className="absolute top-4 right-4 bg-destructive text-destructive-foreground text-sm py-1 px-3 z-10 border-none">
              -{discountPercentage}%
            </Badge>
          )}
          
          <motion.img 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            src={product.imageUrl} 
            alt={product.name} 
            className="relative z-10 w-full max-w-[500px] h-auto object-contain drop-shadow-[0_0_30px_rgba(0,255,65,0.2)]"
          />
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-primary font-mono tracking-widest uppercase text-sm font-bold">{product.brand}</span>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 fill-primary text-primary" />
              <span className="font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-muted-foreground text-sm">({product.reviewCount} Değerlendirme)</span>
            </div>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4 text-foreground">
            {product.name}
          </h1>
          
          <div className="flex flex-col mb-6 bg-card/50 p-6 rounded-xl border border-border/50">
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-lg text-muted-foreground line-through font-mono mb-1">
                {product.originalPrice.toLocaleString('tr-TR')} ₺
              </span>
            )}
            <span className="text-4xl font-bold text-primary font-mono drop-shadow-[0_0_8px_rgba(0,255,65,0.4)]">
              {product.price.toLocaleString('tr-TR')} ₺
            </span>
          </div>
          
          <p className="text-muted-foreground text-base leading-relaxed mb-8">
            {product.description || "Bu ürün için henüz bir açıklama girilmemiştir."}
          </p>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-32 text-sm text-muted-foreground">Stok Durumu:</div>
              <div className="flex-1">
                {product.stock > 10 ? (
                  <Badge variant="outline" className="text-primary border-primary bg-primary/10">Stokta Var</Badge>
                ) : product.stock > 0 ? (
                  <Badge variant="outline" className="text-amber-500 border-amber-500 bg-amber-500/10">Son {product.stock} Ürün</Badge>
                ) : (
                  <Badge variant="outline" className="text-destructive border-destructive bg-destructive/10">Stokta Yok</Badge>
                )}
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="flex items-center gap-4 mt-auto">
            <div className="flex items-center border border-border rounded-lg bg-card overflow-hidden h-12">
              <button 
                className="px-4 py-2 text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                -
              </button>
              <div className="w-12 text-center font-mono font-bold">{quantity}</div>
              <button 
                className="px-4 py-2 text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>
            
            <Button 
              className="flex-1 h-12 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(0,255,65,0.3)] transition-all"
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending || product.stock === 0}
            >
              {addToCartMutation.isPending ? (
                "Ekleniyor..."
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Sepete Ekle
                </>
              )}
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-8 border-t border-border">
            <div className="flex flex-col items-center text-center p-4 rounded-lg bg-card/30 border border-border/30">
              <ShieldCheck className="w-6 h-6 text-primary mb-2" />
              <span className="text-sm font-medium">2 Yıl Garanti</span>
            </div>
            <div className="flex flex-col items-center text-center p-4 rounded-lg bg-card/30 border border-border/30">
              <Truck className="w-6 h-6 text-primary mb-2" />
              <span className="text-sm font-medium">Ücretsiz Kargo</span>
            </div>
            <div className="flex flex-col items-center text-center p-4 rounded-lg bg-card/30 border border-border/30">
              <RotateCcw className="w-6 h-6 text-primary mb-2" />
              <span className="text-sm font-medium">14 Gün İade</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications */}
      {product.specs && Object.keys(product.specs).length > 0 && (
        <div className="mb-16">
          <h2 className="text-2xl font-mono font-bold mb-6 flex items-center">
            <Cpu className="mr-2 text-primary w-6 h-6" /> TEKNİK ÖZELLİKLER
          </h2>
          <div className="bg-card/50 rounded-xl border border-border/50 overflow-hidden">
            <table className="w-full text-sm text-left">
              <tbody>
                {Object.entries(product.specs).map(([key, value], index) => (
                  <tr key={key} className={index % 2 === 0 ? "bg-muted/20" : "bg-transparent"}>
                    <th className="px-6 py-4 font-medium text-foreground w-1/3 border-r border-border/30">{key}</th>
                    <td className="px-6 py-4 text-muted-foreground">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Related Products */}
      {relatedProducts && relatedProducts.products.length > 0 && (
        <div>
          <h2 className="text-2xl font-mono font-bold mb-6">BENZER ÜRÜNLER</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.products
              .filter(p => p.id !== product.id)
              .slice(0, 4)
              .map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
