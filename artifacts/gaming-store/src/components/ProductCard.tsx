import { useState, useMemo, useRef, useCallback } from "react";
import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { ShoppingCart, Star, Heart, Eye, Zap, GitCompare, Truck, Flame, TrendingUp, Check } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useWishlist } from "@/hooks/useWishlist";
import { useCompare } from "@/hooks/useCompare";
import { QuickViewModal } from "@/components/QuickViewModal";

const FALLBACK_IMAGE = "/images/placeholder.png";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact" | "horizontal";
}

/* ─── Holographic shimmer keyframes injected once ─── */
const SHIMMER_CSS = `
@keyframes tg-shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
@keyframes tg-border-pulse{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes tg-scan{0%{top:-4px}100%{top:calc(100% + 4px)}}
@keyframes tg-badge-pop{0%{transform:scale(.7) translateY(-4px);opacity:0}70%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}
@keyframes tg-ripple{0%{transform:scale(0);opacity:.5}100%{transform:scale(4);opacity:0}}
`;

let shimmerInjected = false;
function injectShimmer() {
  if (shimmerInjected || typeof document === "undefined") return;
  const s = document.createElement("style");
  s.textContent = SHIMMER_CSS;
  document.head.appendChild(s);
  shimmerInjected = true;
}

function RippleButton({ onClick, disabled, children, className, style }: {
  onClick: (e: React.MouseEvent) => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now();
    setRipples(r => [...r, { x: e.clientX - rect.left, y: e.clientY - rect.top, id }]);
    setTimeout(() => setRipples(r => r.filter(rr => rr.id !== id)), 700);
    onClick(e);
  };

  return (
    <button onClick={handleClick} disabled={disabled} className={`relative overflow-hidden ${className ?? ""}`} style={style}>
      {ripples.map(rpl => (
        <span key={rpl.id} className="absolute w-8 h-8 rounded-full pointer-events-none"
          style={{
            left: rpl.x - 16, top: rpl.y - 16,
            background: "rgba(0,255,65,0.35)",
            animation: "tg-ripple .7s ease-out forwards",
          }} />
      ))}
      {children}
    </button>
  );
}

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  injectShimmer();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const { toggle: wishToggle, has: wishHas } = useWishlist();
  const { toggle: compareToggle, has: compareHas, isFull } = useCompare();
  const [quickView, setQuickView] = useState(false);
  const [added, setAdded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  /* ── 3D tilt ── */
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    setTilt({ x: dy * -6, y: dx * 6 });
  }, []);
  const handleMouseLeave = useCallback(() => { setTilt({ x: 0, y: 0 }); setHovered(false); }, []);
  const handleMouseEnter = useCallback(() => setHovered(true), []);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "✓ Sepete Eklendi", description: product.name });
          setAdded(true);
          setTimeout(() => setAdded(false), 2200);
        },
        onError: () => toast({ title: "Hata", variant: "destructive" }),
      }
    );
  };

  const handleWishlist = (e: React.MouseEvent) => { e.preventDefault(); wishToggle(product.id); };
  const handleQuickView = (e: React.MouseEvent) => { e.preventDefault(); setQuickView(true); };
  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!compareHas(product.id) && isFull) {
      toast({ title: "Karşılaştırma Dolu", description: "Maks. 3 ürün", variant: "destructive" });
      return;
    }
    compareToggle(product.id);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
  const savings = product.originalPrice ? product.originalPrice - product.price : 0;
  const isWishlisted = wishHas(product.id);
  const isCompared = compareHas(product.id);
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  /* Deterministic seeded values */
  const soldToday = useMemo(() => (product.id * 17 + 43) % 89 + 12, [product.id]);
  const viewerCount = useMemo(() => (product.id * 13 + 7) % 44 + 6, [product.id]);
  const freeShipping = product.price >= 5000;
  const stockBarPct = Math.min(100, (product.stock / 20) * 100);
  const isHot = soldToday > 60;
  const isTrending = product.reviewCount > 80;

  /* ── glow color based on category ── */
  const glowColor = discount > 20 ? "#ff3214" : isHot ? "#f59e0b" : "#00ff41";

  return (
    <>
      <Link href={`/products/${product.id}`}>
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onMouseEnter={handleMouseEnter}
          style={{
            transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(${hovered ? 4 : 0}px)`,
            transition: hovered ? "transform .05s ease-out" : "transform .35s ease-out",
            willChange: "transform",
          }}
          className="h-full"
        >
          <div
            className="group h-full flex flex-col bg-[#0b0b0b] border relative overflow-hidden cursor-pointer"
            style={{
              clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))",
              borderColor: hovered ? `${glowColor}60` : "rgba(255,255,255,0.07)",
              boxShadow: hovered ? `0 8px 32px rgba(0,0,0,.8), 0 0 0 1px ${glowColor}30, inset 0 0 40px ${glowColor}05` : "0 2px 12px rgba(0,0,0,.6)",
              transition: "border-color .2s, box-shadow .2s",
            }}
          >
            {/* Corner accents */}
            <div className="absolute top-0 right-[12px] w-[12px] h-[12px] border-t-[2px] border-r-[2px] z-20 pointer-events-none transition-colors"
              style={{ borderColor: hovered ? glowColor : "rgba(255,255,255,0.15)" }} />
            <div className="absolute bottom-0 left-[12px] w-[12px] h-[12px] border-b-[2px] border-l-[2px] z-20 pointer-events-none transition-colors"
              style={{ borderColor: hovered ? `${glowColor}60` : "rgba(255,255,255,0.06)" }} />

            {/* Holographic shimmer overlay */}
            {hovered && (
              <div className="absolute inset-0 pointer-events-none z-10 opacity-30"
                style={{
                  background: "linear-gradient(105deg, transparent 20%, rgba(0,255,65,.08) 40%, rgba(0,200,255,.08) 50%, transparent 60%)",
                  backgroundSize: "200% 100%",
                  animation: "tg-shimmer 1.5s ease-in-out infinite",
                }} />
            )}

            {/* Scan line sweep */}
            {hovered && (
              <div className="absolute left-0 right-0 h-[2px] pointer-events-none z-10 opacity-20"
                style={{
                  background: `linear-gradient(90deg, transparent, ${glowColor}, transparent)`,
                  animation: "tg-scan 1.8s linear infinite",
                }} />
            )}

            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] via-transparent to-transparent pointer-events-none z-0" />

            {/* ── Image area ── */}
            <div className="relative overflow-hidden bg-[#070707]" style={{ aspectRatio: "1/1" }}>
              {/* Grid background */}
              <div className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                  backgroundImage: `linear-gradient(${glowColor}10 1px,transparent 1px),linear-gradient(90deg,${glowColor}10 1px,transparent 1px)`,
                  backgroundSize: "24px 24px",
                }} />

              {/* Viewer badge — top left */}
              <div className="absolute top-2 left-2 z-30 flex items-center gap-1 px-1.5 py-0.5 bg-black/80 border border-white/8"
                style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[7px] font-mono text-white/35">{viewerCount} inceliyor</span>
              </div>

              {/* Sold today badge */}
              {soldToday > 30 && !isOutOfStock && (
                <div className="absolute top-2 left-[5.5rem] z-30 flex items-center gap-1 px-1.5 py-0.5 border"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                    background: "rgba(245,158,11,0.12)",
                    borderColor: "rgba(245,158,11,0.35)",
                    animation: "tg-badge-pop .4s ease-out",
                  }}>
                  <Flame className="h-2 w-2 text-amber-400" />
                  <span className="text-[7px] font-mono font-black text-amber-400">{soldToday} satıldı</span>
                </div>
              )}

              {/* Action buttons */}
              <div className="absolute top-2 right-2 z-30 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-200">
                {[
                  {
                    icon: Heart, onClick: handleWishlist,
                    active: isWishlisted,
                    activeStyle: { background: "rgba(255,34,0,0.18)", borderColor: "rgba(255,34,0,0.6)" },
                    iconStyle: isWishlisted ? "fill-secondary text-secondary" : "text-white/50",
                  },
                  {
                    icon: Eye, onClick: handleQuickView,
                    active: false,
                    activeStyle: {},
                    iconStyle: "text-white/50",
                    hoverClass: "hover:border-primary/50 hover:text-primary",
                  },
                  {
                    icon: GitCompare, onClick: handleCompare,
                    active: isCompared,
                    activeStyle: { background: "rgba(0,170,255,0.18)", borderColor: "rgba(0,170,255,0.6)" },
                    iconStyle: isCompared ? "text-blue-400" : "text-white/50",
                  },
                ].map(({ icon: Icon, onClick, active, activeStyle, iconStyle }, i) => (
                  <button key={i} onClick={onClick}
                    className="w-7 h-7 flex items-center justify-center border transition-all hover:brightness-125"
                    style={{
                      clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                      background: active ? (activeStyle.background ?? "rgba(0,0,0,.75)") : "rgba(0,0,0,.75)",
                      borderColor: active ? (activeStyle.borderColor ?? "rgba(255,255,255,.15)") : "rgba(255,255,255,.15)",
                    }}>
                    <Icon className={`w-3 h-3 transition-colors ${iconStyle}`} />
                  </button>
                ))}
              </div>

              {/* Badges */}
              <div className="absolute top-0 left-0 z-20 flex flex-col gap-1 pointer-events-none">
                {product.newArrival && (
                  <div className="bg-primary text-black text-[8px] font-black tracking-widest px-2 py-0.5 uppercase"
                    style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 5px) 100%, 0 100%)" }}>
                    YENİ
                  </div>
                )}
                {isHot && !product.newArrival && (
                  <div className="text-[8px] font-black tracking-widest px-2 py-0.5 uppercase flex items-center gap-0.5"
                    style={{ background: "rgba(245,158,11,.9)", color: "#000", clipPath: "polygon(0 0, 100% 0, calc(100% - 5px) 100%, 0 100%)" }}>
                    <Flame className="h-2 w-2" />HOT
                  </div>
                )}
                {isTrending && (
                  <div className="text-[7px] font-black tracking-widest px-2 py-0.5 uppercase flex items-center gap-0.5"
                    style={{ background: "rgba(0,170,255,.85)", color: "#000", clipPath: "polygon(0 0, 100% 0, calc(100% - 5px) 100%, 0 100%)" }}>
                    <TrendingUp className="h-2 w-2" />TREND
                  </div>
                )}
              </div>

              {discount > 0 && (
                <div className="absolute bottom-2 left-2 z-20">
                  <div className="text-white font-black px-2 py-0.5 text-[9px] tracking-wider"
                    style={{
                      background: discount >= 30 ? "rgba(239,68,68,.9)" : "rgba(255,50,20,.85)",
                      clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                    }}>
                    %{discount} İNDİRİM
                  </div>
                </div>
              )}

              {isOutOfStock && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 backdrop-blur-[1px]">
                  <span className="text-white/40 font-mono font-bold text-xs tracking-[0.3em] border border-white/15 px-3 py-1"
                    style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                    STOK YOK
                  </span>
                </div>
              )}

              <motion.img
                src={product.imageUrl || FALLBACK_IMAGE}
                alt={product.name}
                className="w-full h-full object-contain p-4 z-10 relative"
                onError={(e) => { if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) e.currentTarget.src = FALLBACK_IMAGE; }}
                whileHover={{ scale: 1.09 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                style={{ filter: isOutOfStock ? "grayscale(.6) brightness(.6)" : "none" }}
              />
            </div>

            {/* ── Content ── */}
            <div className="flex flex-col flex-1 p-3 gap-1.5 z-10 relative">
              {/* Brand + trending badge */}
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono font-bold text-white/30 uppercase tracking-widest">
                  {product.brand}
                </span>
                {isTrending && (
                  <span className="flex items-center gap-0.5 text-[7px] font-mono font-black text-primary/60">
                    <TrendingUp className="h-2 w-2" />TREND
                  </span>
                )}
              </div>

              <h3 className="text-sm font-bold leading-tight line-clamp-2 text-white/70 group-hover:text-white/90 transition-colors"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>
                {product.name}
              </h3>

              {/* Rating */}
              <div className="flex items-center gap-1">
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} className={`w-2.5 h-2.5 transition-colors ${i < Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "fill-white/6 text-white/6"}`} />
                ))}
                <span className="text-[9px] text-white/25 font-mono ml-1">({product.reviewCount})</span>
              </div>

              {/* Stock bar */}
              {product.stock > 0 && product.stock <= 20 && (
                <div className="space-y-0.5 mt-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[7px] font-mono text-white/20 uppercase tracking-widest">Stok</span>
                    {isLowStock && (
                      <span className="text-[7px] font-black text-orange-400 flex items-center gap-0.5">
                        <Zap className="h-2 w-2" />Son {product.stock}!
                      </span>
                    )}
                  </div>
                  <div className="h-[3px] w-full bg-white/5 overflow-hidden"
                    style={{ clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" }}>
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${stockBarPct}%` }}
                      transition={{ duration: 1, delay: .15, ease: "easeOut" }}
                      className="h-full"
                      style={{ background: stockBarPct > 60 ? "#00ff41" : stockBarPct > 25 ? "#f59e0b" : "#ef4444" }}
                    />
                  </div>
                </div>
              )}

              {/* Shipping */}
              {freeShipping && !isOutOfStock && (
                <div className="flex items-center gap-1 text-[8px] font-bold"
                  style={{ color: "rgba(0,255,65,.5)" }}>
                  <Truck className="h-2.5 w-2.5" />Ücretsiz Kargo
                </div>
              )}

              {/* ── Price + Cart ── */}
              <div className="flex items-end justify-between pt-2 border-t mt-auto"
                style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                <div className="flex flex-col">
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-[9px] text-white/25 line-through font-mono">
                      {product.originalPrice.toLocaleString("tr-TR")} ₺
                    </span>
                  )}
                  <span className="font-black font-mono leading-none text-[1.1rem]"
                    style={{ color: glowColor, textShadow: `0 0 10px ${glowColor}55` }}>
                    {product.price.toLocaleString("tr-TR")} ₺
                  </span>
                  {savings > 0 && (
                    <span className="text-[8px] font-mono font-black mt-0.5" style={{ color: "rgba(0,255,65,.45)" }}>
                      {savings.toLocaleString("tr-TR")} ₺ tasarruf
                    </span>
                  )}
                  {product.price >= 1000 && (
                    <span className="text-[7px] font-mono text-white/20 mt-0.5">
                      12x <span style={{ color: "rgba(0,255,65,.4)" }}>{Math.ceil(product.price / 12).toLocaleString("tr-TR")} ₺</span>
                    </span>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {added ? (
                    <motion.div key="added"
                      initial={{ scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .7, opacity: 0 }}
                      className="flex items-center gap-1 px-3 py-1.5 text-[9px] font-black"
                      style={{
                        background: "rgba(0,255,65,.15)", border: "1px solid rgba(0,255,65,.5)", color: "#00ff41",
                        clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))",
                      }}>
                      <Check className="h-3 w-3" />Eklendi
                    </motion.div>
                  ) : (
                    <motion.div key="cart" initial={{ opacity: 1 }}>
                      <RippleButton
                        onClick={handleAddToCart}
                        disabled={addToCartMutation.isPending || isOutOfStock}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                        style={{
                          background: "transparent",
                          border: `1px solid ${glowColor}55`,
                          color: glowColor,
                          clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))",
                        }}
                      >
                        <ShoppingCart className="w-3 h-3" />
                        {addToCartMutation.isPending ? "..." : "Ekle"}
                      </RippleButton>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </Link>

      <QuickViewModal productId={quickView ? product.id : null} onClose={() => setQuickView(false)} />
    </>
  );
}
