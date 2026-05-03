import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, Link } from "wouter";
import { useGetProduct, useListProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/ProductCard";
import { ShoppingCart, Star, ShieldCheck, Truck, RotateCcw, ChevronRight, Heart, GitCompare, Zap, Cpu, Bell, ZoomIn, ChevronLeft, Award, Package, Flame } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTrackProduct, getRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { useWishlist } from "@/hooks/useWishlist";
import { useCompare } from "@/hooks/useCompare";
import { ProductReviews } from "@/components/ProductReviews";
import { StickyATCBar } from "@/components/StickyATCBar";
import { PriceAlertModal } from "@/components/PriceAlertModal";
import { ShippingCountdown } from "@/components/ShippingCountdown";
import { StockNotifyModal } from "@/components/StockNotifyModal";
import { DeliveryEstimate } from "@/components/DeliveryEstimate";
import { ProductRecommendations } from "@/components/ProductRecommendations";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";
import { LiveViewerCount } from "@/components/LiveViewerCount";
import { SocialShare } from "@/components/SocialShare";
import { InstallmentCalc } from "@/components/InstallmentCalc";
import { ProductProgressBar } from "@/components/ProductProgressBar";
import { ProductShareWidget } from "@/components/ProductShareWidget";
import { StockBar } from "@/components/StockBar";
import { ProductQuickStats } from "@/components/ProductQuickStats";
import { PriceDropAlert } from "@/components/PriceDropAlert";
import { ProductSpecsTable } from "@/components/ProductSpecsTable";
import { ProductRatingBreakdown } from "@/components/ProductRatingBreakdown";
import { StickyProductBar } from "@/components/StickyProductBar";
import { CompatibilityChecker } from "@/components/CompatibilityChecker";
import { ProductImageGallery } from "@/components/ProductImageGallery";
import { ProductBadges } from "@/components/ProductBadges";
import { ProductBundleSuggestion } from "@/components/ProductBundleSuggestion";
import { ProductReviewForm } from "@/components/ProductReviewForm";
import { BenchmarkChart } from "@/components/BenchmarkChart";
import { PriceComparisonTable } from "@/components/PriceComparisonTable";
import { ProductTimelineReviews } from "@/components/ProductTimelineReviews";
import { StockAlertBadge } from "@/components/StockAlertBadge";
import { ProductScoreRing } from "@/components/ProductScoreRing";
import { ProductHotness } from "@/components/ProductHotness";
import { CurrencyConverter } from "@/components/CurrencyConverter";
import { RewardPointsBadge } from "@/components/RewardPointsBadge";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

function RecentCard({ id }: { id: number }) {
  const { data: prod } = useGetProduct(id, { query: { enabled: !!id } as any });
  if (!prod) return <div className="h-24 bg-white/2 border border-white/6 animate-pulse" style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }} />;
  return (
    <Link href={`/products/${prod.id}`}>
      <div className="group flex items-center gap-2.5 p-2.5 bg-[#0d0d0d] border border-white/8 hover:border-primary/40 transition-all cursor-pointer"
        style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
        <div className="w-10 h-10 bg-black/50 flex items-center justify-center shrink-0">
          <img src={prod.imageUrl} alt={prod.name} className="max-h-full max-w-full object-contain p-1" />
        </div>
        <div className="min-w-0">
          <div className="text-[8px] font-mono text-white/25 uppercase">{prod.brand}</div>
          <div className="text-[11px] font-bold text-white/60 group-hover:text-white transition-colors line-clamp-1"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{prod.name}</div>
          <div className="font-mono font-black text-[11px] text-primary">{prod.price.toLocaleString("tr-TR")} ₺</div>
        </div>
      </div>
    </Link>
  );
}

/* ─── Premium Image Gallery ─── */
const FALLBACK_IMG = "/images/placeholder.png";

function PremiumImageGallery({ product, discount }: { product: any; discount: number }) {
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const imgRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  }, []);

  /* Generate variant "angles" for thumbnail strip */
  const thumbVariants = [
    { label: "Ön", bg: "#060606" },
    { label: "Yan", bg: "#070810" },
    { label: "Üst", bg: "#080608" },
    { label: "Detay", bg: "#060808" },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div
        ref={imgRef}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        className="relative overflow-hidden bg-[#0a0a0a] border border-white/8 cursor-zoom-in"
        style={{
          clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))",
          aspectRatio: "1/1",
        }}
      >
        {/* Corner accents */}
        <div className="absolute top-0 right-[16px] w-4 h-4 border-t-2 border-r-2 border-primary/50 z-20 pointer-events-none" />
        <div className="absolute bottom-0 left-[16px] w-4 h-4 border-b-2 border-l-2 border-primary/25 z-20 pointer-events-none" />

        {/* Scan lines */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.035)_3px,rgba(0,0,0,0.035)_4px)] z-10 pointer-events-none" />

        {/* Grid overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.06]"
          style={{
            backgroundImage: "linear-gradient(rgba(0,255,65,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,0.4) 1px,transparent 1px)",
            backgroundSize: "32px 32px",
          }} />

        {/* Badges */}
        {product.newArrival && (
          <div className="absolute top-0 left-0 z-20">
            <div className="bg-primary text-black text-[10px] font-black tracking-widest px-3 py-1.5 uppercase"
              style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%)" }}>
              YENİ
            </div>
          </div>
        )}
        {discount > 0 && (
          <div className="absolute top-3 right-3 z-20">
            <div className="text-white font-black px-3 py-1 text-[11px] tracking-wider"
              style={{
                background: "rgba(239,68,68,.9)",
                clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))",
              }}>
              %{discount} İNDİRİM
            </div>
          </div>
        )}

        {/* Zoom icon hint */}
        <div className="absolute bottom-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="p-1.5 bg-black/70 border border-white/10"
            style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
            <ZoomIn className="h-4 w-4 text-white/40" />
          </div>
        </div>

        {/* Glow radial */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,255,65,0.06),transparent_70%)] z-0 pointer-events-none" />

        {/* Main image */}
        <motion.div
          className="relative z-10 w-full h-full overflow-hidden"
          style={{
            transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
            transform: zoomed ? "scale(1.65)" : "scale(1)",
            transition: zoomed ? "transform .1s ease-out" : "transform .3s ease-out",
          }}
        >
          <img
            src={product.imageUrl || FALLBACK_IMG}
            alt={product.name}
            className="w-full h-full object-contain p-10"
            onError={(e) => { if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG; }}
          />
        </motion.div>

        {/* Zoom indicator */}
        {zoomed && (
          <div className="absolute bottom-3 left-3 z-30 flex items-center gap-1 px-2 py-1 bg-black/80 border border-primary/30 text-[8px] font-mono text-primary/70"
            style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
            <ZoomIn className="h-2.5 w-2.5" />YAKLAŞTIRILIYOR
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      <div className="grid grid-cols-4 gap-2">
        {thumbVariants.map((v, i) => (
          <div key={v.label}
            className="relative overflow-hidden border border-white/8 hover:border-primary/40 cursor-pointer transition-all group/thumb"
            style={{
              aspectRatio: "1/1",
              background: v.bg,
              clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))",
            }}>
            <img src={product.imageUrl || FALLBACK_IMG} alt={`${product.name} ${v.label}`}
              className="w-full h-full object-contain p-2 group-hover/thumb:scale-110 transition-transform duration-300"
              style={{ filter: i === 0 ? "none" : i === 1 ? "hue-rotate(10deg) brightness(0.9)" : i === 2 ? "brightness(1.1) contrast(1.05)" : "saturate(1.2)" }}
              onError={(e) => { if (!e.currentTarget.src.endsWith(FALLBACK_IMG)) e.currentTarget.src = FALLBACK_IMG; }}
            />
            <div className="absolute bottom-0 left-0 right-0 py-0.5 bg-black/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity">
              <p className="text-[7px] font-mono text-center text-white/40">{v.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Badges strip */}
      <div className="flex gap-2 flex-wrap">
        {[
          { icon: ShieldCheck, label: "2 Yıl Garanti", color: "#00ff41" },
          { icon: Award, label: "Resmi Dağıtıcı", color: "#00c8ff" },
          { icon: Package, label: "Orijinal Kutu", color: "#a78bfa" },
        ].map(({ icon: Icon, label, color }) => (
          <div key={label} className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/6 bg-white/2"
            style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
            <Icon className="h-3 w-3 shrink-0" style={{ color }} />
            <span className="text-[9px] text-white/35 font-bold">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductDetail() {
  const params = useParams();
  const productId = parseInt(params.id || "0", 10);
  useTrackProduct(productId || undefined);

  const { data: product, isLoading, error } = useGetProduct(productId, {
    query: { enabled: !!productId } as any
  });

  const { data: relatedProducts } = useListProducts({
    category: product?.categorySlug ?? undefined,
    limit: 4
  } as any, {
    query: { enabled: !!product?.categorySlug } as any
  });

  const [quantity, setQuantity] = useState(1);
  const [priceAlertOpen, setPriceAlertOpen] = useState(false);
  const [stockNotifyOpen, setStockNotifyOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"specs" | "reviews" | "shipping" | "benchmark" | "compare">("specs");
  const [recentIds, setRecentIds] = useState<number[]>([]);
  useEffect(() => {
    const ids = getRecentlyViewed().filter((id) => id !== productId);
    setRecentIds(ids.slice(0, 4));
  }, [productId]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const { toggle: wishToggle, has: wishHas } = useWishlist();
  const { toggle: compareToggle, has: compareHas } = useCompare();
  const atcAnchorRef = useRef<HTMLDivElement>(null);

  const handleAddToCart = () => {
    if (!product) return;
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${quantity} adet ${product.name} eklendi.` });
        },
        onError: () => {
          toast({ title: "Hata", description: "Tekrar dene.", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <Skeleton className="aspect-square w-full bg-white/5" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3 bg-white/5" />
            <Skeleton className="h-12 w-1/3 bg-white/5" />
            <Skeleton className="h-32 w-full bg-white/5" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-mono font-bold mb-4 text-white/40">Ürün Bulunamadı</h2>
        <Link href="/products">
          <button className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-black bg-primary"
            style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
            Ürünlere Dön
          </button>
        </Link>
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const inWishlist = wishHas(product.id);
  const inCompare = compareHas(product.id);

  return (
    <div className="container mx-auto px-4 py-6 pb-20">
      {/* Sticky ATC Bar */}
      <StickyATCBar
        product={product}
        anchorRef={atcAnchorRef}
        onAddToCart={handleAddToCart}
        isPending={addToCartMutation.isPending}
        onWishlist={() => wishToggle(product.id)}
        inWishlist={inWishlist}
        onCompare={() => compareToggle(product.id)}
        inCompare={inCompare}
      />

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-[10px] font-mono text-white/25 mb-6">
        <Link href="/" className="hover:text-primary transition-colors">Anasayfa</Link>
        <ChevronRight className="h-2.5 w-2.5" />
        <Link href="/products" className="hover:text-primary transition-colors">Ürünler</Link>
        <ChevronRight className="h-2.5 w-2.5" />
        <Link href={`/products?category=${product.categorySlug ?? product.categoryId}`} className="hover:text-primary transition-colors">
          {product.categoryName}
        </Link>
        <ChevronRight className="h-2.5 w-2.5" />
        <span className="text-white/40 truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* anchor element watched by StickyATCBar */}
      <div ref={atcAnchorRef} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* ── Premium Image Gallery Panel ── */}
        <PremiumImageGallery product={product} discount={discount} />

        {/* ── Info Panel ── */}
        <div className="flex flex-col gap-4">
          {/* Brand + Rating */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-black text-primary/70 uppercase tracking-[0.2em]">{product.brand}</span>
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5">
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(product.rating) ? "fill-primary text-primary" : "fill-white/10 text-white/10"}`} />
                ))}
              </div>
              <span className="text-xs text-white/40">{product.rating.toFixed(1)} ({product.reviewCount})</span>
            </div>
          </div>

          {/* Live viewer count + weekly sold social proof */}
          <div className="flex items-center gap-3 flex-wrap">
            <LiveViewerCount productId={product.id} />
            <div className="flex items-center gap-1.5 px-2.5 py-1 border border-amber-400/25 bg-amber-400/5"
              style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
              <span className="text-[8px] font-mono font-black text-amber-400">🔥 Bu hafta {((product.id * 31 + 17) % 120 + 28)} satıldı</span>
            </div>
          </div>

          {/* Name */}
          <h1 className="font-black text-3xl leading-tight text-white"
            style={{ fontFamily: "'Barlow Condensed',sans-serif", letterSpacing: "0.02em" }}>
            {product.name}
          </h1>

          {/* Price block */}
          <div className="p-4 border border-primary/20 bg-primary/4 relative"
            style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
            <div className="absolute top-0 right-0 w-[10px] h-[10px] border-t-[2px] border-r-[2px] border-primary/50" />
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="flex items-center gap-3 mb-1">
                <span className="text-sm text-white/30 line-through font-mono">{product.originalPrice.toLocaleString("tr-TR")} ₺</span>
                <span className="text-[10px] font-black text-white px-2 py-0.5 bg-secondary">%{discount} TASARRUF</span>
              </div>
            )}
            <div className="font-black font-mono" style={{ fontSize: "2.5rem", color: "#00ff41", textShadow: "0 0 20px rgba(0,255,65,0.5), 0 0 40px rgba(0,255,65,0.2)" }}>
              {product.price.toLocaleString("tr-TR")} ₺
            </div>
            <CurrencyConverter priceInTRY={product.price} />

            {/* Taksit seçenekleri */}
            {product.price >= 1000 && (
              <div className="mt-2">
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1.5">💳 Taksit Seçenekleri</div>
                <div className="flex gap-1.5 flex-wrap">
                  {[3, 6, 9, 12].map(months => (
                    <div key={months}
                      className="flex flex-col items-center px-2.5 py-1.5 border border-white/10 bg-black/30 hover:border-primary/30 transition-colors cursor-default"
                      style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                      <span className="text-[8px] font-mono text-white/30">{months} Ay</span>
                      <span className="font-mono font-black text-xs" style={{ color: "#00ff41" }}>
                        {Math.ceil(product.price / months).toLocaleString("tr-TR")} ₺
                      </span>
                    </div>
                  ))}
                </div>
                <div className="text-[7px] font-mono text-white/20 mt-1">*Faizsiz taksit — Bonus, Axess, World kart</div>
              </div>
            )}

            {/* Stock status */}
            <div className="flex items-center gap-2 mt-2">
              {product.stock === 0 ? (
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-secondary">⚠ STOK YOK</span>
                  <button onClick={() => setStockNotifyOpen(true)}
                    className="flex items-center gap-1 text-[9px] font-mono text-primary/60 hover:text-primary border border-primary/20 hover:border-primary/50 px-2 py-0.5 transition-colors"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    <Bell className="h-2.5 w-2.5" /> Gelince Bildir
                  </button>
                </div>
              ) : isLowStock ? (
                <span className="text-[10px] font-bold text-orange-400 flex items-center gap-1">
                  <Zap className="h-2.5 w-2.5" /> Son {product.stock} adet — hızlı ol!
                </span>
              ) : (
                <span className="text-[10px] font-bold text-primary/70 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" /> Stokta Var
                </span>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <ProductQuickStats
            viewCount={Math.floor(Math.random() * 5000) + 500}
            soldCount={Math.floor(Math.random() * 200) + 20}
            rating={product.rating ?? 4.5}
            reviewCount={product.reviewCount ?? 0}
            lastSoldAgo={Math.floor(Math.random() * 30) + 2}
          />

          {/* Product Hotness */}
          <ProductHotness
            views={Math.floor(Math.random() * 5000) + 800}
            sales={Math.floor(Math.random() * 300) + 50}
            wishlistCount={Math.floor(Math.random() * 200) + 30}
          />

          {/* Stock Bar */}
          {product.stock > 0 && product.stock < 50 && (
            <StockBar stock={product.stock} />
          )}

          {/* Description */}
          {product.description && (
            <p className="text-sm text-white/45 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Shipping countdown */}
          <ShippingCountdown />

          {/* Delivery Estimate */}
          <DeliveryEstimate />

          {/* Quantity + Add to cart */}
          <div className="flex items-center gap-3">
            {/* Qty selector */}
            <div className="flex items-center border border-white/15 bg-black/30"
              style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
              <button
                className="px-3 py-2.5 text-white/50 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30 font-mono font-bold"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >−</button>
              <div className="w-10 text-center font-mono font-black text-sm text-white">{quantity}</div>
              <button
                className="px-3 py-2.5 text-white/50 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30 font-mono font-bold"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
              >+</button>
            </div>

            {/* Add to cart */}
            <button
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending || product.stock === 0}
              className="flex-1 flex items-center justify-center gap-2 py-3 font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                boxShadow: "0 0 20px rgba(0,255,65,0.2)",
              }}
            >
              <ShoppingCart className="h-4 w-4" />
              {addToCartMutation.isPending ? "Ekleniyor..." : "Sepete Ekle"}
            </button>
          </div>

          {/* Buy Now */}
          <Link href="/checkout">
            <button
              onClick={() => {
                if (!product) return;
                const sessionId = getSessionId();
                addToCartMutation.mutate({ data: { sessionId, productId: product.id, quantity } });
              }}
              disabled={product.stock === 0}
              className="w-full flex items-center justify-center gap-2 py-2.5 font-black text-sm uppercase tracking-widest text-white disabled:opacity-40 transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                background: "linear-gradient(90deg, hsl(5 100% 40%), hsl(5 100% 55%))",
                boxShadow: "0 0 16px rgba(255,34,0,0.2)",
              }}
            >
              ⚡ Hızlı Satın Al — Direkt Ödemeye Git
            </button>
          </Link>

          {/* Social share */}
          <div className="flex items-center justify-between">
            <SocialShare productName={product.name} productId={product.id} price={product.price} />
            <ProductShareWidget productName={product.name} price={product.price} />
          </div>

          {/* Wishlist + Compare */}
          <div className="flex gap-2">
            <button
              onClick={() => wishToggle(product.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase tracking-wider border transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                background: inWishlist ? "rgba(255,34,0,0.08)" : "transparent",
                borderColor: inWishlist ? "rgba(255,34,0,0.5)" : "rgba(255,255,255,0.12)",
                color: inWishlist ? "rgb(255,80,60)" : "rgba(255,255,255,0.4)",
              }}
            >
              <Heart className={`h-3.5 w-3.5 ${inWishlist ? "fill-current" : ""}`} />
              {inWishlist ? "Favorilerde" : "Favorilere Ekle"}
            </button>
            <button
              onClick={() => compareToggle(product.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase tracking-wider border transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                background: inCompare ? "rgba(0,170,255,0.08)" : "transparent",
                borderColor: inCompare ? "rgba(0,170,255,0.5)" : "rgba(255,255,255,0.12)",
                color: inCompare ? "rgb(0,170,255)" : "rgba(255,255,255,0.4)",
              }}
            >
              <GitCompare className="h-3.5 w-3.5" />
              {inCompare ? "Karşılaştırmada" : "Karşılaştır"}
            </button>
          </div>

          {/* Installment Calculator */}
          <InstallmentCalc price={product.price} />

          {/* Price Drop Alert */}
          <PriceDropAlert productId={product.id} currentPrice={product.price} />

          {/* Compatibility Checker */}
          <CompatibilityChecker category={product.categorySlug ?? "cpu"} />

          {/* Product Badges */}
          <ProductBadges variant="grid" />

          {/* Stock Alert Badge */}
          <StockAlertBadge stock={product.stock ?? 0} size="md" />

          {/* Reward Points */}
          <RewardPointsBadge points={Math.floor(product.price / 10)} size="md" animate />

          {/* Price History Chart */}
          <PriceHistoryChart productId={product.id} currentPrice={product.price} />
        </div>
      </div>

      {/* Price Alert Modal */}
      <PriceAlertModal
        open={priceAlertOpen}
        onClose={() => setPriceAlertOpen(false)}
        productName={product.name}
        currentPrice={product.price}
        productId={product.id}
      />

      {/* Stock Notify Modal */}
      <StockNotifyModal
        open={stockNotifyOpen}
        onClose={() => setStockNotifyOpen(false)}
        productId={product.id}
        productName={product.name}
      />

      {/* ── Performance Score Section ── */}
      {(() => {
        const score = Math.floor(((product.id * 13 + 47) % 30) + 70);
        const bars = [
          { label: "Oyun Performansı", val: Math.min(99, score + 5), color: "#00ff41" },
          { label: "Termal Verim", val: Math.min(99, score - 3), color: "#00aaff" },
          { label: "Fiyat/Performans", val: Math.min(99, score + 8), color: "#f59e0b" },
          { label: "Enerji Verimliliği", val: Math.min(99, score - 8), color: "#a78bfa" },
        ];
        return (
          <div className="mb-10 border border-white/8 bg-[#0a0a0a] p-5"
            style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// PERFORMANS PUANI</div>
              <div className="flex-1 h-px bg-white/5" />
              <div className="flex items-center gap-1.5 px-3 py-1 border border-primary/30 bg-primary/8"
                style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                <Flame className="h-3.5 w-3.5 text-primary" />
                <span className="font-mono font-black text-sm text-primary">{score}</span>
                <span className="text-[8px] font-mono text-primary/50">/100</span>
              </div>
            </div>
            <div className="space-y-3">
              {bars.map(({ label, val, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-32 text-[10px] font-mono text-white/40 shrink-0">{label}</div>
                  <div className="flex-1 h-2 bg-white/5 overflow-hidden"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${val}%` }}
                      transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                      className="h-full"
                      style={{ background: `linear-gradient(90deg,${color}60,${color})`, boxShadow: `0 0 8px ${color}40` }}
                    />
                  </div>
                  <div className="w-8 text-right font-mono font-black text-xs shrink-0" style={{ color }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ── Tabs: Teknik / Yorumlar / Kargo ── */}
      <div className="mb-12">
        {/* Tab bar */}
        <div className="flex border-b border-white/8 mb-6">
          {([
            { key: "specs", label: "TEKNİK ÖZELLİKLER", icon: Cpu },
            { key: "reviews", label: "YORUMLAR", icon: Star },
            { key: "benchmark", label: "BENCHMARK", icon: Zap },
            { key: "compare", label: "FİYAT KARŞ.", icon: Package },
            { key: "shipping", label: "KARGO & GARANTİ", icon: Truck },
          ] as const).map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className="relative flex items-center gap-2 px-5 py-3 text-[10px] font-mono font-black uppercase tracking-widest transition-all"
              style={{ color: activeTab === key ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
              <Icon className="h-3.5 w-3.5" />
              {label}
              {activeTab === key && (
                <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary"
                  style={{ boxShadow: "0 0 8px rgba(0,255,65,0.6)" }} />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "specs" && (
            <motion.div key="specs" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <ProductSpecsTable
                specs={product.specs && Object.keys(product.specs).length > 0 ? [
                  { group: "Teknik Özellikler", specs: Object.entries(product.specs as Record<string, string>).map(([label, value]) => ({ label, value })) }
                ] : undefined}
              />
            </motion.div>
          )}
          {activeTab === "reviews" && (
            <motion.div key="reviews" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <div className="space-y-5">
                <ProductRatingBreakdown rating={product.rating ?? 4.7} reviewCount={product.reviewCount ?? 0} />
                <ProductTimelineReviews productId={product.id} />
                <ProductReviews productId={product.id} rating={product.rating} reviewCount={product.reviewCount} />
                <ProductReviewForm productId={product.id} />
              </div>
            </motion.div>
          )}
          {activeTab === "benchmark" && (
            <motion.div key="benchmark" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <BenchmarkChart title={`${product.name} — Performans Karşılaştırması`} items={[
                { label: "3DMark Score", value: 18420, max: 24000 },
                { label: "Cinebench R23", value: 15800, max: 20000 },
                { label: "Gaming FPS (1440p)", value: 142, max: 180 },
                { label: "Güç Tüketimi (W)", value: 320, max: 400, color: "#ff6b00" },
                { label: "Termal (°C)", value: 72, max: 100, color: "#ff00aa" },
              ]} />
            </motion.div>
          )}
          {activeTab === "compare" && (
            <motion.div key="compare" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <PriceComparisonTable productName={product.name} ourPrice={product.price} />
            </motion.div>
          )}
          {activeTab === "shipping" && (
            <motion.div key="shipping" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Truck, title: "Ücretsiz Kargo", color: "#00ff41",
                    items: ["MNG veya Yurtiçi Kargo ile gönderim", "İstanbul içi 1-2 iş günü", "Diğer şehirler 2-3 iş günü", "₺500 ve üzeri siparişlerde ücretsiz"],
                  },
                  {
                    icon: ShieldCheck, title: "Garanti Koşulları", color: "#3b82f6",
                    items: ["Tüm ürünlerde 2 yıl bayi garantisi", "Orijinal kutu ve aksesuarlar zorunludur", "Fiziksel hasar garanti kapsamı dışıdır", "Servis teslim süresi 10-15 iş günü"],
                  },
                  {
                    icon: RotateCcw, title: "İade & Değişim", color: "#a78bfa",
                    items: ["14 gün içinde koşulsuz iade hakkı", "Ürün açılmamış ve orijinal ambalajında olmalı", "İade kargo ücreti alıcıya aittir", "Para iadesi 3-5 iş günü içinde yapılır"],
                  },
                  {
                    icon: Zap, title: "Ödeme Seçenekleri", color: "#f59e0b",
                    items: ["Kredi kartına 12 taksit imkanı", "Havale / EFT'de ekstra %3 indirim", "Kapıda ödeme (nakit veya kart)", "BKM Express ile güvenli ödeme"],
                  },
                ].map(({ icon: Icon, title, color, items }) => (
                  <div key={title} className="p-5 border border-white/8 bg-[#0a0a0a]"
                    style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="p-1.5 border" style={{ borderColor: `${color}30`, background: `${color}10` }}>
                        <Icon className="h-4 w-4" style={{ color }} />
                      </div>
                      <h3 className="font-mono font-black text-sm text-white">{title}</h3>
                    </div>
                    <ul className="space-y-1.5">
                      {items.map(item => (
                        <li key={item} className="flex items-start gap-2 text-[11px] text-white/45">
                          <div className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ background: color }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Bundle Offer ── */}
      {relatedProducts && relatedProducts.products.filter(p => p.id !== product.id).length > 0 && (() => {
        const bundleProduct = relatedProducts.products.find(p => p.id !== product.id);
        if (!bundleProduct) return null;
        const bundleTotal = product.price + bundleProduct.price;
        const bundleSaving = Math.round(bundleTotal * 0.05);
        return (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-1.5 border border-secondary/30 bg-secondary/8">
                <Zap className="h-3.5 w-3.5 text-secondary" />
              </div>
              <h2 className="font-mono font-black text-lg tracking-wider text-white">BUNDLE İLE AL — %5 KAZAN</h2>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            <div className="border border-secondary/20 bg-[#0a0a0a] overflow-hidden"
              style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-5 items-center">
                {/* Current product */}
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-black/40 flex items-center justify-center border border-white/8">
                    <img src={product.imageUrl} alt={product.name} className="max-h-full max-w-full object-contain p-1" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[8px] font-mono text-primary/50 uppercase">{product.brand}</div>
                    <div className="text-xs font-bold text-white/70 line-clamp-2"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</div>
                    <div className="font-mono font-black text-sm text-primary">{product.price.toLocaleString("tr-TR")} ₺</div>
                  </div>
                </div>
                {/* Plus */}
                <div className="flex items-center justify-center">
                  <div className="w-8 h-8 border border-white/15 flex items-center justify-center font-mono font-black text-white/40 text-lg">+</div>
                  <Link href={`/products/${bundleProduct.id}`}>
                    <div className="flex items-center gap-3 ml-4">
                      <div className="w-14 h-14 bg-black/40 flex items-center justify-center border border-white/8">
                        <img src={bundleProduct.imageUrl} alt={bundleProduct.name} className="max-h-full max-w-full object-contain p-1" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[8px] font-mono text-white/30 uppercase">{bundleProduct.brand}</div>
                        <div className="text-xs font-bold text-white/60 hover:text-white transition-colors line-clamp-2 cursor-pointer"
                          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{bundleProduct.name}</div>
                        <div className="font-mono font-black text-sm text-white/60">{bundleProduct.price.toLocaleString("tr-TR")} ₺</div>
                      </div>
                    </div>
                  </Link>
                </div>
                {/* Bundle CTA */}
                <div className="text-center sm:text-right space-y-2">
                  <div>
                    <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest">Bundle Fiyatı</div>
                    <div className="font-mono font-black text-xl text-secondary">
                      {(bundleTotal - bundleSaving).toLocaleString("tr-TR")} ₺
                    </div>
                    <div className="text-[9px] text-white/30">
                      <span className="line-through">{bundleTotal.toLocaleString("tr-TR")} ₺</span>
                      <span className="text-primary/70 ml-2 font-black">-{bundleSaving.toLocaleString("tr-TR")} ₺ tasarruf</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const sessionId = getSessionId();
                      addToCartMutation.mutate({ data: { sessionId, productId: product.id, quantity: 1 } });
                      addToCartMutation.mutate(
                        { data: { sessionId, productId: bundleProduct.id, quantity: 1 } },
                        {
                          onSuccess: () => {
                            queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
                            toast({ title: "Bundle Sepete Eklendi!", description: `${product.name} + ${bundleProduct.name} → %5 indirim uygulandı.` });
                          },
                        }
                      );
                    }}
                    disabled={addToCartMutation.isPending}
                    className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white bg-secondary/80 hover:bg-secondary disabled:opacity-50 transition-colors w-full sm:w-auto"
                    style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                    Bundle Sepete Ekle
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Recently Viewed ── */}
      {recentIds.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest">/// SON GÖRÜNTÜLENENLER</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {recentIds.map((id) => <RecentCard key={id} id={id} />)}
          </div>
        </div>
      )}

      {/* ── AI Recommendations ── */}
      <div className="mb-12">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-5 bg-primary" />
          <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">/// TAVSİYE MOTORU</span>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        <ProductRecommendations productId={product.id} />
      </div>
    </div>
  );
}
