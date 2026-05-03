import { useState } from "react";
import { Link } from "wouter";
import { useGetCart, useRemoveFromCart, useAddToCart, getGetCartQueryKey, useGetPopularProducts } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft, Tag, ShieldCheck, Truck, RotateCcw, Zap, TrendingUp, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ProductCard } from "@/components/ProductCard";
import { CheckoutProgress } from "@/components/CheckoutProgress";
import { CartUpsellStrip } from "@/components/CartUpsellStrip";

export function Cart() {
  const sessionId = getSessionId();
  const { data: cart, isLoading } = useGetCart({ sessionId });
  const { data: popular } = useGetPopularProducts();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const removeFromCartMutation = useRemoveFromCart();
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState<null | {
    code: string; discount: number; type: "percent" | "fixed"; discountAmount: number; description: string;
  }>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const handleRemove = (itemId: number, productName: string) => {
    removeFromCartMutation.mutate(
      { itemId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Ürün Silindi", description: `${productName} sepetten çıkarıldı.` });
        },
      }
    );
  };

  const handleCoupon = async () => {
    if (!coupon || !cart) return;
    setCouponLoading(true);
    try {
      const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
      const r = await fetch(`${BASE}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: coupon, cartTotal: cart.total }),
      });
      const data = await r.json();
      if (!r.ok) { toast({ title: "Geçersiz Kupon", description: data.error ?? "Kupon kodu bulunamadı.", variant: "destructive" }); return; }
      setCouponApplied(data);
      const label = data.type === "percent" ? `%${data.discount} indirim` : `${data.discountAmount.toLocaleString("tr-TR")} ₺ indirim`;
      toast({ title: `✓ ${data.code} uygulandı!`, description: `${label} sepetine eklendi.` });
    } finally { setCouponLoading(false); }
  };

  const addToCartMutation = useAddToCart();
  const removeCoupon = () => { setCouponApplied(null); setCoupon(""); };
  const [showTip, setShowTip] = useState(true);

  const handleQuantityChange = async (productId: number, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    if (newQty < 1) { handleRemove(productId, ""); return; }
    if (delta > 0) {
      addToCartMutation.mutate(
        { data: { sessionId, productId, quantity: 1 } },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) }) }
      );
    } else {
      const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
      await fetch(`${BASE}/api/cart/${productId}/quantity`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, quantity: newQty }),
      });
      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <Skeleton className="h-8 w-8 bg-white/5" />
          <Skeleton className="h-8 w-40 bg-white/5" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full bg-white/4" />)}
          </div>
          <Skeleton className="h-72 w-full bg-white/4" />
        </div>
      </div>
    );
  }

  const hasItems = cart && cart.items.length > 0;
  const discount = couponApplied ? couponApplied.discountAmount : 0;
  const finalTotal = cart ? cart.total - discount : 0;

  // Cross-sell: popular products not already in cart
  const cartProductIds = new Set(cart?.items.map(i => i.productId) ?? []);
  const crossSell = popular?.filter(p => !cartProductIds.has(p.id)).slice(0, 4) ?? [];

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      {/* Checkout Progress */}
      <div className="max-w-lg mx-auto mb-8">
        <CheckoutProgress currentStep={0} />
      </div>

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="p-2 border border-primary/30 bg-primary/8 relative"
          style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
          <ShoppingCart className="h-5 w-5 text-primary" />
          {hasItems && (
            <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-secondary text-white text-[8px] font-black flex items-center justify-center">
              {cart.itemCount}
            </div>
          )}
        </div>
        <div>
          <div className="text-[8px] font-mono text-primary/40 uppercase tracking-[0.3em]">/// SATIN ALMA</div>
          <h1 className="font-mono font-black text-3xl tracking-wider text-white">SEPETİM</h1>
        </div>
        {hasItems && (
          <div className="ml-auto flex items-center gap-3">
            <div className="text-[9px] font-mono text-white/25">
              {cart.itemCount} ürün
            </div>
            <div className="h-3 w-px bg-white/10" />
            <div className="text-[9px] font-mono font-black text-primary/70">
              {cart.total.toLocaleString("tr-TR")} ₺
            </div>
            {/* progress toward free shipping */}
            {cart.total < 5000 && (
              <div className="hidden md:flex items-center gap-2 text-[8px] font-mono text-white/25">
                <div className="w-20 h-1 bg-white/6 overflow-hidden" style={{ clipPath: "polygon(0 0,calc(100% - 2px) 0,100% 2px,100% 100%,2px 100%,0 calc(100% - 2px))" }}>
                  <div className="h-full bg-primary/40 transition-all duration-700" style={{ width: `${Math.min(100, (cart.total / 5000) * 100)}%` }} />
                </div>
                Ücretsiz kargoya <span className="text-primary/60">{(5000 - cart.total).toLocaleString("tr-TR")} ₺</span> kaldı
              </div>
            )}
            {cart.total >= 5000 && (
              <motion.span initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="hidden md:flex items-center gap-1 text-[8px] font-mono text-primary/60">
                <Truck className="h-2.5 w-2.5" /> Ücretsiz Kargo Kazandın!
              </motion.span>
            )}
          </div>
        )}
      </div>

      {!hasItems ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/8"
          style={{ clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))" }}>
          <div className="relative mb-6">
            <ShoppingCart className="h-16 w-16 text-white/8" />
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
              <span className="text-[9px] font-black text-primary">0</span>
            </div>
          </div>
          <h2 className="font-mono font-black text-xl text-white/25 mb-2">Sepetiniz Boş</h2>
          <p className="text-sm text-white/15 mb-6 max-w-sm">Yeni nesil gaming donanımlarını keşfetmek için ürünlere göz atın.</p>
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <Link href="/products">
              <button className="px-8 py-3 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                Ürünleri İncele →
              </button>
            </Link>
            <Link href="/build">
              <button className="px-8 py-3 text-xs font-black uppercase tracking-widest text-primary/70 border border-primary/25 hover:border-primary/50 hover:text-primary transition-colors"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                PC Yapılandırıcı
              </button>
            </Link>
          </div>
          <div className="flex items-center gap-6 text-[9px] font-mono text-white/15">
            {[["🚀","Aynı gün kargo"],["🛡️","Resmi garanti"],["↩️","14 gün iade"]].map(([icon, txt]) => (
              <span key={String(txt)} className="flex items-center gap-1">{icon} {txt}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Cart Items ── */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {cart.items.map((item, idx) => {
                const monthlyInstalment = Math.round(item.price / 12);
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.05 }}
                    className="relative flex items-center gap-4 p-4 bg-[#0d0d0d] border border-white/8 hover:border-primary/30 transition-colors group"
                    style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}
                  >
                    {/* Corner accent */}
                    <div className="absolute top-0 right-0 w-[10px] h-[10px] border-t-[1px] border-r-[1px] border-primary/20 group-hover:border-primary/50 transition-colors" />

                    {/* Image */}
                    <Link href={`/products/${item.productId}`}>
                      <div className="w-20 h-20 bg-black/60 flex items-center justify-center shrink-0 cursor-pointer hover:border-primary/30 border border-white/5 transition-colors">
                        <img src={item.productImageUrl} alt={item.productName} className="max-w-full max-h-full object-contain p-2" />
                      </div>
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.productId}`}>
                        <h3 className="font-bold text-sm text-white/75 hover:text-white transition-colors line-clamp-2 cursor-pointer"
                          style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: "0.95rem" }}>
                          {item.productName}
                        </h3>
                      </Link>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="font-mono font-black text-primary text-base" style={{ textShadow: "0 0 8px rgba(0,255,65,0.35)" }}>
                          {item.price.toLocaleString("tr-TR")} ₺
                        </span>
                        <span className="text-[9px] font-mono text-white/20 border border-white/8 px-1.5 py-0.5">
                          12 taksit: {monthlyInstalment.toLocaleString("tr-TR")} ₺/ay
                        </span>
                        {item.quantity > 1 && (
                          <span className="text-[9px] font-mono text-white/15 border border-white/5 px-1.5 py-0.5"
                            style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                            ara: {item.subtotal.toLocaleString("tr-TR")} ₺
                          </span>
                        )}
                      </div>
                      {/* Quantity controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center border border-white/10 bg-black/30"
                          style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                          <button
                            onClick={() => handleQuantityChange(item.productId, item.quantity, -1)}
                            disabled={removeFromCartMutation.isPending || addToCartMutation.isPending}
                            className="w-7 h-7 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30">
                            <Minus className="h-2.5 w-2.5" />
                          </button>
                          <div className="w-8 text-center font-mono font-black text-xs text-white/80">{item.quantity}</div>
                          <button
                            onClick={() => handleQuantityChange(item.productId, item.quantity, 1)}
                            disabled={removeFromCartMutation.isPending || addToCartMutation.isPending}
                            className="w-7 h-7 flex items-center justify-center text-white/40 hover:text-primary hover:bg-primary/5 transition-colors disabled:opacity-30">
                            <Plus className="h-2.5 w-2.5" />
                          </button>
                        </div>
                        <span className="text-[9px] font-mono text-white/20">× {item.price.toLocaleString("tr-TR")} ₺</span>
                      </div>
                    </div>

                    {/* Subtotal + Remove */}
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="text-[9px] font-mono text-white/20 uppercase tracking-wider mb-0.5">Toplam</div>
                        <div className="font-mono font-black text-base text-white/80">
                          {item.subtotal.toLocaleString("tr-TR")} ₺
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemove(item.productId, item.productName)}
                        disabled={removeFromCartMutation.isPending}
                        className="p-2 text-white/20 hover:text-secondary transition-colors border border-white/6 hover:border-secondary/40"
                        style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            <Link href="/products">
              <button className="flex items-center gap-1.5 text-xs text-white/30 hover:text-primary transition-colors mt-2">
                <ArrowLeft className="h-3.5 w-3.5" /> Alışverişe Devam Et
              </button>
            </Link>

            {/* ── Estimated Delivery ── */}
            <div className="flex items-center gap-3 px-4 py-2.5 border border-white/6 bg-white/2"
              style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
              <Truck className="h-4 w-4 text-primary/50 shrink-0" />
              <div className="flex-1">
                <p className="text-[9px] font-black text-white/50 uppercase tracking-wider">Tahmini Teslim Tarihi</p>
                <p className="text-[10px] text-white/30 mt-0.5">
                  {(() => {
                    const d = new Date();
                    d.setDate(d.getDate() + (d.getDay() >= 4 ? 4 : 2));
                    return d.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
                  })()}
                </p>
              </div>
              <span className="text-[8px] font-black text-primary/50 bg-primary/8 border border-primary/20 px-2 py-0.5"
                style={{ clipPath: "polygon(0 0,calc(100%-3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100%-3px))" }}>
                ÜCRETSİZ KARGO
              </span>
            </div>

            {/* ── Quick tip ── */}
            {showTip && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-3 px-4 py-2.5 border border-amber-500/15 bg-amber-500/4"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                <Zap className="h-3.5 w-3.5 text-amber-400/60 shrink-0" />
                <p className="text-[9px] text-amber-300/50 flex-1">
                  Sepetindeki ürünleri <span className="font-black">TEKDEN10</span> kodu ile %10 indirimli alabilirsin!
                </p>
                <button onClick={() => setShowTip(false)} className="text-white/15 hover:text-white/40 transition-colors text-xs">✕</button>
              </motion.div>
            )}

            {/* ── Bundle Savings bar ── */}
            {cart.itemCount >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 px-4 py-3 border border-primary/20 bg-primary/4"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}
              >
                <Zap className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-black text-primary/80 uppercase tracking-wider">Kombo Avantajı!</p>
                  <p className="text-[9px] text-white/35">{cart.itemCount} ürün aldınız — ekstra %5 indirim için TEKDEN10 kullanın</p>
                </div>
                <div className="font-mono font-black text-sm text-primary/70">
                  -{Math.round(cart.total * 0.05).toLocaleString("tr-TR")} ₺
                </div>
              </motion.div>
            )}
          </div>

          {/* ── Order Summary ── */}
          <div className="space-y-4">
            {/* Coupon hint banner */}
            {!couponApplied && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 px-4 py-3 border border-dashed border-primary/25 bg-primary/4"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}
              >
                <span className="text-lg shrink-0">🏷</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-black text-primary/80 uppercase tracking-wider">İndirim Kuponu Var!</p>
                  <p className="text-[9px] text-white/35">
                    <span className="font-mono font-black text-primary/70 bg-primary/10 px-1.5 py-0.5 rounded">TEKDEN10</span>
                    {" "} kodunu kullan → %10 indirim kazan
                  </p>
                </div>
                <button
                  onClick={() => { setCoupon("TEKDEN10"); }}
                  className="shrink-0 text-[8px] font-black uppercase tracking-wider text-primary/60 border border-primary/20 px-2 py-1 hover:bg-primary/10 transition-colors"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}
                >
                  Kopyala
                </button>
              </motion.div>
            )}

            <div className="border border-white/8 bg-[#0a0a0a] overflow-hidden"
              style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
              <div className="px-5 py-3 border-b border-white/6 bg-primary/4">
                <span className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">/// SİPARİŞ ÖZETİ</span>
              </div>

              <div className="p-5 space-y-3">
                {/* Item breakdown */}
                <div className="space-y-2 pb-3 border-b border-white/5">
                  {cart.items.map(item => (
                    <div key={item.id} className="flex justify-between text-xs text-white/30">
                      <span className="truncate max-w-[160px]">{item.productName}</span>
                      <span className="font-mono shrink-0 ml-2">{item.subtotal.toLocaleString("tr-TR")} ₺</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between text-sm text-white/40">
                  <span>Ara Toplam ({cart.itemCount} ürün)</span>
                  <span className="font-mono">{cart.total.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between text-sm text-white/40">
                  <span>Kargo</span>
                  <span className="font-mono text-primary font-bold">ÜCRETSİZ</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-sm text-primary">
                    <span className="flex items-center gap-2">
                      <Tag className="h-3 w-3" /> {couponApplied.code}
                      <button onClick={removeCoupon} className="text-[9px] text-white/30 hover:text-red-400 transition-colors border border-white/10 px-1 py-0.5" style={{ clipPath: "polygon(0 0,calc(100%-3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100%-3px))" }}>✕</button>
                    </span>
                    <span className="font-mono font-bold">-{discount.toLocaleString("tr-TR")} ₺</span>
                  </div>
                )}

                <div className="border-t border-white/6 pt-3 flex justify-between items-end">
                  <span className="text-sm font-bold text-white/60 uppercase tracking-wider">Genel Toplam</span>
                  <div className="font-mono font-black text-2xl" style={{ color: "#00ff41", textShadow: "0 0 15px rgba(0,255,65,0.4)" }}>
                    {finalTotal.toLocaleString("tr-TR")} ₺
                  </div>
                </div>

                {/* Savings callout */}
                {(discount > 0 || cart.total >= 5000) && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-primary/8 border border-primary/20 text-[9px] font-mono"
                    style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                    <span className="text-primary shrink-0">🎉</span>
                    <span className="text-primary/70">
                      Bu siparişte toplam <span className="font-black text-primary">{(discount + (cart.total >= 5000 ? Math.round(cart.total * 0.05) : 0)).toLocaleString("tr-TR")} ₺</span> tasarruf ettiniz!
                    </span>
                  </div>
                )}

                {/* 12-month instalments */}
                <div className="flex justify-between text-[9px] font-mono text-white/20 border-t border-white/4 pt-2">
                  <span>12 Taksit seçeneğiyle</span>
                  <span className="text-secondary/60 font-black">{Math.round(finalTotal / 12).toLocaleString("tr-TR")} ₺/ay</span>
                </div>

                {/* Loyalty points earned */}
                <div className="flex items-center gap-2 px-3 py-2.5 border border-amber-500/20 bg-amber-500/4 mt-1"
                  style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                  <span className="text-amber-400 text-base shrink-0">⭐</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] font-mono text-amber-300/60">Bu siparişle </span>
                    <span className="text-[10px] font-black font-mono text-amber-400">{Math.floor(finalTotal / 10).toLocaleString("tr-TR")} Puan</span>
                    <span className="text-[9px] font-mono text-amber-300/60"> kazanacaksınız</span>
                  </div>
                  <span className="text-[7px] font-mono text-amber-400/35 shrink-0">10₺ = 1 puan</span>
                </div>

                {/* Coupon */}
                <div className="pt-2 flex gap-2">
                  <div className="flex-1 flex items-center gap-2 bg-white/4 border border-white/8 px-3 py-2"
                    style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                    <Tag className="h-3 w-3 text-white/25 shrink-0" />
                    <input
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                      placeholder="Kupon kodu"
                      disabled={!!couponApplied}
                      className="bg-transparent text-xs text-white/70 placeholder:text-white/20 outline-none w-full uppercase"
                    />
                  </div>
                  <button
                    onClick={handleCoupon}
                    disabled={!coupon || !!couponApplied || couponLoading}
                    className="px-3 py-2 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 transition-colors border border-primary/30 text-primary hover:bg-primary/10 min-w-[60px]"
                    style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
                  >
                    {couponLoading ? "..." : "Uygula"}
                  </button>
                </div>
                {!couponApplied && <p className="text-[9px] text-white/15 text-center">TEKDEN10 kodunu dene (%10 indirim)</p>}
                {couponApplied && discount > 0 && (
                  <div className="flex items-center justify-center gap-1.5 py-1.5 border border-primary/20 bg-primary/6"
                    style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                    <TrendingUp className="h-3 w-3 text-primary shrink-0" />
                    <span className="text-[9px] font-mono font-black text-primary">
                      {discount.toLocaleString("tr-TR")} ₺ tasarruf ettiniz!
                    </span>
                  </div>
                )}

                {/* Checkout button */}
                <Link href="/checkout">
                  <button
                    className="w-full py-3.5 font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-all flex items-center justify-center gap-2 mt-2"
                    style={{
                      clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
                      boxShadow: "0 0 24px rgba(0,255,65,0.25)",
                    }}
                  >
                    Güvenli Ödeme Yap <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>

                {/* Trust badges */}
                <div className="flex items-center justify-center gap-3 pt-2">
                  {["🔒 SSL", "🏦 3D Secure", "🛡️ PCI DSS"].map((t) => (
                    <span key={t} className="text-[8px] font-mono font-black text-white/20 border border-white/8 px-2 py-0.5 tracking-wider">{t}</span>
                  ))}
                </div>

                {/* Back to shopping link */}
                <Link href="/products">
                  <div className="flex items-center justify-center gap-1.5 text-[9px] font-mono text-white/20 hover:text-primary/60 transition-colors pt-1 cursor-pointer">
                    ← Alışverişe Devam Et
                  </div>
                </Link>
              </div>
            </div>

            {/* Estimated Delivery */}
            {hasItems && (() => {
              const now = new Date();
              const cutoff = new Date(); cutoff.setHours(16, 0, 0, 0);
              const sameDayEligible = now < cutoff;
              const deliveryDate = new Date(now);
              deliveryDate.setDate(deliveryDate.getDate() + (sameDayEligible ? 1 : 2));
              const days = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
              const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
              const label = `${days[deliveryDate.getDay()]} ${deliveryDate.getDate()} ${months[deliveryDate.getMonth()]}`;
              return (
                <div className="border border-primary/15 bg-primary/4 p-4"
                  style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
                  <div className="flex items-center gap-3">
                    <Truck className="h-4 w-4 text-primary/70 shrink-0" />
                    <div className="flex-1">
                      <p className="text-[10px] font-black text-primary/80 uppercase tracking-wider">TAHMİNİ TESLİMAT</p>
                      <p className="text-[10px] text-white/40 mt-0.5">
                        <span className="text-primary font-black">{label}</span>
                        {sameDayEligible ? " — saat 16:00'a kadar siparişlerde" : " — yarın sipariş ver"}
                      </p>
                    </div>
                    <div className="text-[8px] font-mono text-primary/40 border border-primary/15 px-2 py-1" style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                      {sameDayEligible ? "BUGÜN SIPARIŞ VER" : "YARININ TESLİMATI"}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Upsell strip */}
            <CartUpsellStrip cartTotal={finalTotal} />

            {/* Install plan */}
            <div className="border border-secondary/20 bg-secondary/4 p-4"
              style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
              <div className="flex items-start gap-3">
                <Zap className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black text-secondary uppercase tracking-wider">12 AY TAKSİT</p>
                  <p className="text-[10px] text-white/30 mt-0.5">
                    {cart.total > 0 ? `Aylık sadece ${Math.round(finalTotal / 12).toLocaleString("tr-TR")} ₺` : "Taksit seçeneği mevcut"}
                  </p>
                </div>
              </div>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: ShieldCheck, label: "Garanti" },
                { icon: Truck, label: "Ücretsiz Kargo" },
                { icon: RotateCcw, label: "14 Gün İade" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 p-2.5 border border-white/5 bg-white/2"
                  style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                  <Icon className="h-3.5 w-3.5 text-primary/60" />
                  <span className="text-[8px] text-white/25 font-bold text-center">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Cross-sell recommendations ── */}
      {crossSell.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-1.5 border border-primary/30 bg-primary/8">
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
            </div>
            <div>
              <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// ÖNERILER</div>
              <h2 className="font-mono font-black text-xl tracking-wider">
                {hasItems ? "BUNLARI DA BEĞENEBİLİRSİNİZ" : "POPÜLER ÜRÜNLER"}
              </h2>
            </div>
            <div className="flex-1 h-px bg-white/5 ml-2" />
            <Link href="/products">
              <button className="text-[9px] font-mono text-primary/50 hover:text-primary transition-colors flex items-center gap-1">
                Tümü <ArrowRight className="h-3 w-3" />
              </button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {crossSell.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
