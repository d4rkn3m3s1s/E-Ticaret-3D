import { useState } from "react";
import { Link } from "wouter";
import { useGetCart, useRemoveFromCart, getGetCartQueryKey, useGetPopularProducts } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft, Tag, ShieldCheck, Truck, RotateCcw, Zap, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ProductCard } from "@/components/ProductCard";

export function Cart() {
  const sessionId = getSessionId();
  const { data: cart, isLoading } = useGetCart({ sessionId });
  const { data: popular } = useGetPopularProducts();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const removeFromCartMutation = useRemoveFromCart();
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);

  const handleRemove = (productId: number, productName: string) => {
    removeFromCartMutation.mutate(
      { data: { sessionId, productId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Ürün Silindi", description: `${productName} sepetten çıkarıldı.` });
        },
      }
    );
  };

  const handleCoupon = () => {
    if (coupon.toLowerCase() === "tekden10") {
      setCouponApplied(true);
      toast({ title: "Kupon Uygulandı!", description: "%10 indirim sepetine eklendi." });
    } else {
      toast({ title: "Geçersiz Kupon", description: "Bu kupon kodu bulunamadı.", variant: "destructive" });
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
  const discount = couponApplied && cart ? Math.round(cart.total * 0.1) : 0;
  const finalTotal = cart ? cart.total - discount : 0;

  // Cross-sell: popular products not already in cart
  const cartProductIds = new Set(cart?.items.map(i => i.productId) ?? []);
  const crossSell = popular?.filter(p => !cartProductIds.has(p.id)).slice(0, 4) ?? [];

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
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
          <div className="ml-auto text-[9px] font-mono text-white/25">
            {cart.itemCount} ürün • {cart.total.toLocaleString("tr-TR")} ₺
          </div>
        )}
      </div>

      {!hasItems ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-white/8"
          style={{ clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))" }}>
          <ShoppingCart className="h-16 w-16 text-white/8 mb-5" />
          <h2 className="font-mono font-black text-xl text-white/25 mb-2">Sepetiniz Boş</h2>
          <p className="text-sm text-white/20 mb-8 max-w-sm">Yeni nesil gaming donanımlarını keşfetmek için ürünlere göz atın.</p>
          <Link href="/products">
            <button className="px-8 py-3 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
              style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
              Alışverişe Başla →
            </button>
          </Link>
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
                        <span className="text-[9px] text-white/20">× {item.quantity}</span>
                        <span className="text-[9px] font-mono text-white/20 border border-white/8 px-1.5 py-0.5">
                          12 taksit: {monthlyInstalment.toLocaleString("tr-TR")} ₺/ay
                        </span>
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
                    <span className="flex items-center gap-1"><Tag className="h-3 w-3" /> TEKDEN10</span>
                    <span className="font-mono font-bold">-{discount.toLocaleString("tr-TR")} ₺</span>
                  </div>
                )}

                <div className="border-t border-white/6 pt-3 flex justify-between items-end">
                  <span className="text-sm font-bold text-white/60 uppercase tracking-wider">Genel Toplam</span>
                  <div className="font-mono font-black text-2xl" style={{ color: "#00ff41", textShadow: "0 0 15px rgba(0,255,65,0.4)" }}>
                    {finalTotal.toLocaleString("tr-TR")} ₺
                  </div>
                </div>

                {/* 12-month instalments */}
                <div className="flex justify-between text-[9px] font-mono text-white/20 border-t border-white/4 pt-2">
                  <span>12 Taksit seçeneğiyle</span>
                  <span className="text-secondary/60 font-black">{Math.round(finalTotal / 12).toLocaleString("tr-TR")} ₺/ay</span>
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
                      disabled={couponApplied}
                      className="bg-transparent text-xs text-white/70 placeholder:text-white/20 outline-none w-full uppercase"
                    />
                  </div>
                  <button
                    onClick={handleCoupon}
                    disabled={!coupon || couponApplied}
                    className="px-3 py-2 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 transition-colors border border-primary/30 text-primary hover:bg-primary/10"
                    style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
                  >
                    Uygula
                  </button>
                </div>
                {!couponApplied && <p className="text-[9px] text-white/15 text-center">TEKDEN10 kodunu dene (%10 indirim)</p>}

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
                  {["SSL", "3D Secure", "PCI DSS"].map((t) => (
                    <span key={t} className="text-[8px] font-mono font-black text-white/20 border border-white/8 px-2 py-0.5 tracking-wider">{t}</span>
                  ))}
                </div>
              </div>
            </div>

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
