import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Star } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to product detail
    const sessionId = getSessionId();
    
    addToCartMutation.mutate({
      data: {
        sessionId,
        productId: product.id,
        quantity: 1,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        toast({
          title: "Sepete Eklendi",
          description: `${product.name} sepetinize eklendi.`,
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

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link href={`/products/${product.id}`}>
      <motion.div
        whileHover={{ y: -5, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="h-full"
      >
        <Card className="h-full flex flex-col overflow-hidden bg-card/80 border-border/50 hover:border-primary/50 hover:shadow-[0_0_15px_rgba(0,255,65,0.15)] transition-all duration-300 relative group group-hover:bg-card">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-0 pointer-events-none" />
          
          <div className="relative aspect-square p-6 overflow-hidden flex items-center justify-center bg-black/40">
            {product.newArrival && (
              <Badge className="absolute top-3 left-3 bg-secondary hover:bg-secondary text-secondary-foreground z-10 border-none shadow-[0_0_10px_rgba(170,0,255,0.5)]">
                YENİ
              </Badge>
            )}
            {discountPercentage > 0 && (
              <Badge className="absolute top-3 right-3 bg-destructive hover:bg-destructive text-destructive-foreground z-10 border-none shadow-[0_0_10px_rgba(255,0,0,0.5)]">
                -{discountPercentage}%
              </Badge>
            )}
            <motion.img 
              src={product.imageUrl} 
              alt={product.name} 
              className="object-contain w-full h-full max-h-[200px] z-10 drop-shadow-2xl"
              initial={{ scale: 0.9 }}
              whileHover={{ scale: 1.1, rotate: 2 }}
              transition={{ duration: 0.4 }}
            />
          </div>
          
          <CardContent className="p-4 flex-1 flex flex-col z-10">
            <div className="text-xs text-muted-foreground font-mono mb-1">{product.brand}</div>
            <h3 className="font-semibold text-sm leading-tight mb-2 line-clamp-2 text-foreground group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            
            <div className="flex items-center space-x-1 mt-auto pt-2">
              <Star className="w-3.5 h-3.5 fill-primary text-primary" />
              <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
            </div>
          </CardContent>
          
          <CardFooter className="p-4 pt-0 flex items-center justify-between z-10">
            <div className="flex flex-col">
              {product.originalPrice && product.originalPrice > product.price ? (
                <>
                  <span className="text-xs text-muted-foreground line-through font-mono">
                    {product.originalPrice.toLocaleString('tr-TR')} ₺
                  </span>
                  <span className="font-bold text-primary font-mono text-lg drop-shadow-[0_0_5px_rgba(0,255,65,0.3)]">
                    {product.price.toLocaleString('tr-TR')} ₺
                  </span>
                </>
              ) : (
                <span className="font-bold text-foreground font-mono text-lg">
                  {product.price.toLocaleString('tr-TR')} ₺
                </span>
              )}
            </div>
            
            <Button 
              size="icon" 
              className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 transition-all rounded-full"
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending || product.stock === 0}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="sr-only">Sepete Ekle</span>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </Link>
  );
}
