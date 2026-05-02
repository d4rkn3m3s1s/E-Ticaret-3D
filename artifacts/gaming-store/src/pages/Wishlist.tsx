import { Link } from "wouter";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";
import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

function WishlistItem({ id, onRemove }: { id: number; onRemove: (id: number) => void }) {
  const { data: product, isLoading } = useGetProduct(id);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  if (isLoading) {
    return (
      <div className="h-24 bg-white/4 border border-white/6 animate-pulse"
        style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }} />
    );
  }
  if (!product) return null;

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${product.name} eklendi.` });
        },
      }
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex items-center gap-4 bg-[#0d0d0d] border border-white/8 hover:border-primary/30 transition-colors p-4"
      style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}
    >
      {/* Image */}
      <Link href={`/products/${product.id}`}>
        <div className="w-20 h-20 bg-black/50 flex items-center justify-center shrink-0 cursor-pointer">
          <img src={product.imageUrl} alt={product.name} className="max-h-full max-w-full object-contain p-2" />
        </div>
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">{product.brand}</div>
        <Link href={`/products/${product.id}`}>
          <h3 className="font-bold text-sm text-white/80 hover:text-white transition-colors cursor-pointer line-clamp-1 mt-0.5"
            style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2 mt-1">
          {discount > 0 && (
            <span className="text-[10px] text-white/30 line-through font-mono">
              {product.originalPrice?.toLocaleString("tr-TR")} ₺
            </span>
          )}
          <span className="font-black font-mono text-primary" style={{ textShadow: "0 0 8px rgba(0,255,65,0.4)" }}>
            {product.price.toLocaleString("tr-TR")} ₺
          </span>
          {discount > 0 && (
            <span className="text-[9px] font-black text-white px-1.5 py-px bg-secondary">%{discount} İNDİRİM</span>
          )}
        </div>
        {product.stock === 0 && (
          <span className="text-[10px] text-secondary font-bold">STOK YOK</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleAddToCart}
          disabled={addToCartMutation.isPending || product.stock === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-colors"
          style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
        >
          <ShoppingCart className="h-3 w-3" />
          Sepete Ekle
        </button>
        <button
          onClick={() => onRemove(id)}
          className="p-2 text-white/20 hover:text-secondary transition-colors border border-white/8 hover:border-secondary/40"
          style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

export function Wishlist() {
  const { ids, toggle } = useWishlist();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const handleAddAll = () => {
    const sessionId = getSessionId();
    let count = 0;
    ids.forEach((id) => {
      addToCartMutation.mutate(
        { data: { sessionId, productId: id, quantity: 1 } },
        {
          onSuccess: () => {
            count++;
            queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
            if (count === ids.length) {
              toast({ title: "Tümü Sepete Eklendi", description: `${ids.length} ürün sepete eklendi.` });
            }
          },
        }
      );
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/products">
          <button className="flex items-center gap-1.5 text-xs text-white/40 hover:text-primary transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            Geri
          </button>
        </Link>
        <div className="flex items-center gap-3 flex-1">
          <div className="p-2 border border-secondary/30 bg-secondary/10"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            <Heart className="h-5 w-5 text-secondary fill-secondary" />
          </div>
          <div className="flex-1">
            <h1 className="font-mono font-black text-2xl tracking-wider text-white">FAVORİLERİM</h1>
            <p className="text-xs text-white/30 mt-0.5">{ids.length} ürün kaydedildi</p>
          </div>
          {ids.length > 1 && (
            <button
              onClick={handleAddAll}
              disabled={addToCartMutation.isPending}
              className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-50 transition-colors shrink-0"
              style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Tümünü Sepete Ekle
            </button>
          )}
        </div>
      </div>

      {ids.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-white/8">
          <Heart className="h-16 w-16 text-white/10 mb-4" />
          <h3 className="font-mono font-black text-xl text-white/30 mb-2">Favori Listeniz Boş</h3>
          <p className="text-sm text-white/20 mb-6">Beğendiğin ürünleri kaydetmek için kalp ikonuna tıkla.</p>
          <Link href="/products">
            <button className="px-6 py-2 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
              style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
              Ürünleri İncele
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {ids.map((id) => (
            <WishlistItem key={id} id={id} onRemove={toggle} />
          ))}
        </div>
      )}
    </div>
  );
}
