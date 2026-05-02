import { Link } from "wouter";
import { useGetCart, useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export function Cart() {
  const sessionId = getSessionId();
  const { data: cart, isLoading } = useGetCart({ sessionId });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const removeFromCartMutation = useRemoveFromCart();

  const handleRemove = (productId: number, productName: string) => {
    removeFromCartMutation.mutate({
      data: {
        sessionId,
        productId
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        toast({
          title: "Ürün Silindi",
          description: `${productName} sepetten çıkarıldı.`,
        });
      },
      onError: () => {
        toast({
          title: "Hata",
          description: "Ürün silinirken bir hata oluştu.",
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-mono font-bold mb-8">SEPETİM</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2].map(i => (
              <Skeleton key={i} className="h-32 w-full bg-card rounded-xl" />
            ))}
          </div>
          <div>
            <Skeleton className="h-64 w-full bg-card rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const hasItems = cart && cart.items.length > 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-mono font-bold mb-8 tracking-tight flex items-center">
        <ShoppingCart className="mr-3 text-primary w-8 h-8" /> 
        SEPETİM
        {hasItems && <span className="ml-4 text-xl text-muted-foreground font-normal">({cart.itemCount} Ürün)</span>}
      </h1>

      {!hasItems ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-xl bg-card/20">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
            <ShoppingCart className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Sepetiniz boş</h2>
          <p className="text-muted-foreground max-w-md mb-8">
            Sepetinizde henüz hiç ürün bulunmuyor. Yeni nesil oyuncu donanımlarını keşfetmek için ürünler sayfamızı ziyaret edin.
          </p>
          <Link href="/products">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-[0_0_15px_rgba(0,255,65,0.3)]">
              Alışverişe Başla
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item, index) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                key={item.id} 
                className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-card/50 border border-border/50 rounded-xl hover:border-primary/30 transition-colors"
              >
                <div className="w-24 h-24 bg-black/40 rounded-lg p-2 flex items-center justify-center flex-shrink-0">
                  <img src={item.productImageUrl} alt={item.productName} className="max-w-full max-h-full object-contain" />
                </div>
                
                <div className="flex-1 text-center sm:text-left">
                  <Link href={`/products/${item.productId}`}>
                    <h3 className="font-bold text-lg hover:text-primary transition-colors line-clamp-2 mb-1">{item.productName}</h3>
                  </Link>
                  <div className="text-primary font-mono font-bold text-lg drop-shadow-[0_0_5px_rgba(0,255,65,0.3)]">
                    {item.price.toLocaleString('tr-TR')} ₺
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="flex flex-col items-center bg-muted/30 px-4 py-2 rounded-lg border border-border/50">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Miktar</span>
                    <span className="font-mono font-bold text-lg">{item.quantity}</span>
                  </div>
                  
                  <div className="text-right hidden sm:block min-w-[120px]">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider block mb-1">Toplam</span>
                    <span className="font-mono font-bold text-lg">{item.subtotal.toLocaleString('tr-TR')} ₺</span>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleRemove(item.productId, item.productName)}
                    disabled={removeFromCartMutation.isPending}
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              </motion.div>
            ))}
            
            <div className="pt-4">
              <Link href="/products">
                <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Alışverişe Devam Et
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Order Summary */}
          <div>
            <div className="bg-card/50 border border-border/50 rounded-xl p-6 sticky top-24">
              <h3 className="font-mono text-xl font-bold mb-6 border-b border-border/50 pb-4">SİPARİŞ ÖZETİ</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Ara Toplam ({cart.itemCount} Ürün)</span>
                  <span className="font-mono">{cart.total.toLocaleString('tr-TR')} ₺</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Kargo</span>
                  <span className="font-mono text-primary">Ücretsiz</span>
                </div>
                
                <Separator className="bg-border/50 my-4" />
                
                <div className="flex justify-between items-end">
                  <span className="text-lg font-bold">Genel Toplam</span>
                  <span className="text-3xl font-mono font-bold text-primary drop-shadow-[0_0_8px_rgba(0,255,65,0.4)]">
                    {cart.total.toLocaleString('tr-TR')} ₺
                  </span>
                </div>
              </div>
              
              <Button className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(0,255,65,0.3)]">
                Güvenli Ödeme Yap <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              
              <div className="mt-6 flex items-center justify-center space-x-2 text-xs text-muted-foreground">
                <span className="px-2 py-1 bg-muted/50 rounded border border-border">SSL</span>
                <span className="px-2 py-1 bg-muted/50 rounded border border-border">3D Secure</span>
                <span className="px-2 py-1 bg-muted/50 rounded border border-border">PCI DSS</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
