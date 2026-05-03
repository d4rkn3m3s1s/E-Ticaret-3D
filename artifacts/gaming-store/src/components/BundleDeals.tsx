import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ShoppingCart, Package, Clock, Zap, Star, ArrowRight, ChevronRight } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getSessionId } from "@/lib/cart-session";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");

interface BundleProduct {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  brand: string;
  rating?: number;
}

interface Bundle {
  id: number;
  title: string;
  description: string;
  badge: string;
  products: BundleProduct[];
  discountPercent: number;
  discountAmount: number;
  discountType: string;
  totalOriginalPrice: number;
  totalPrice: number;
  totalBundlePrice: number;
  savings: number;
  savingsPercent: number;
  accentColor: string;
  endsAt: string | null;
}

function BundleCountdown({ endsAt, color }: { endsAt: string; color: string }) {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
      setLeft(diff);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [endsAt]);

  if (left <= 0) return null;
  const h = Math.floor(left / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return (
    <div className="flex items-center gap-1.5 text-[9px] font-mono" style={{ color }}>
      <Clock className="h-3 w-3" />
      <span className="font-black">{String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}</span>
      <span className="opacity-60">kaldı</span>
    </div>
  );
}

function BundleCard({ bundle, onAddAll }: { bundle: Bundle; onAddAll: (ids: number[]) => void }) {
  const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
  const color = bundle.accentColor;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="relative border bg-[#0a0a0a] overflow-hidden group"
      style={{ clipPath: clip(14), borderColor: `${color}25`, background: `linear-gradient(135deg, #0a0a0a 0%, ${color}06 100%)` }}
    >
      {/* Top accent line */}
      <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${color}50, transparent)` }} />

      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 text-[8px] font-mono font-black uppercase tracking-widest"
                style={{ background: `${color}20`, border: `1px solid ${color}40`, color }}>
                {bundle.badge}
              </span>
              {bundle.endsAt && <BundleCountdown endsAt={bundle.endsAt} color={color} />}
            </div>
            <h3 className="font-black text-white text-base leading-tight tracking-wide" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
              {bundle.title}
            </h3>
            {bundle.description && (
              <p className="text-[10px] font-mono text-white/35 mt-1 line-clamp-2">{bundle.description}</p>
            )}
          </div>
          {/* Savings badge */}
          <div className="shrink-0 text-center p-2 border" style={{ clipPath: clip(6), borderColor: `${color}30`, background: `${color}12` }}>
            <div className="text-[9px] font-mono text-white/40 uppercase">Tasarruf</div>
            <div className="text-base font-black" style={{ color }}>%{bundle.savingsPercent}</div>
          </div>
        </div>

        {/* Products grid */}
        <div className="space-y-1.5">
          {bundle.products.filter(Boolean).map((product, i) => (
            <div key={product.id}>
              {i > 0 && (
                <div className="flex items-center justify-center text-white/15 font-mono text-[10px] my-1.5">
                  <div className="flex-1 h-px bg-white/5" />
                  <span className="px-2 font-black" style={{ color: `${color}60` }}>+</span>
                  <div className="flex-1 h-px bg-white/5" />
                </div>
              )}
              <Link href={`${BASE}/products/${product.id}`}>
                <div className="flex items-center gap-3 p-2.5 bg-white/3 border border-white/6 hover:border-white/15 transition-all cursor-pointer"
                  style={{ clipPath: clip(6) }}>
                  <div className="w-10 h-10 bg-black/40 flex items-center justify-center shrink-0">
                    <img src={product.imageUrl} alt={product.name} className="max-h-full max-w-full object-contain p-1" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[8px] font-mono text-white/25 uppercase">{product.brand}</div>
                    <div className="text-[11px] font-bold text-white/70 line-clamp-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {product.name}
                    </div>
                    {product.rating && (
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {[1,2,3,4,5].map(s => (
                          <div key={s} className="w-1.5 h-1.5 rounded-full" style={{ background: s <= Math.round(product.rating!) ? "#f59e0b" : "rgba(255,255,255,0.1)" }} />
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono font-black text-sm" style={{ color }}>{fmt(product.price)} ₺</div>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <div className="text-[9px] font-mono text-white/25 line-through">{fmt(product.originalPrice)} ₺</div>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Pricing summary */}
        <div className="p-3 border" style={{ clipPath: clip(8), borderColor: `${color}20`, background: `${color}06` }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-mono text-white/35">Toplam (Ayrı Ayrı)</span>
            <span className="text-[11px] font-mono text-white/35 line-through">{fmt(bundle.totalOriginalPrice)} ₺</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-black text-white/60">Bundle Fiyatı</span>
            <div className="text-right">
              <span className="text-lg font-black" style={{ color }}>{fmt(bundle.totalBundlePrice)} ₺</span>
              <div className="text-[9px] font-mono" style={{ color: `${color}70` }}>
                {fmt(bundle.savings)} ₺ tasarruf
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="flex gap-2">
          <button
            onClick={() => onAddAll(bundle.products.filter(Boolean).map(p => p.id))}
            className="flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-widest transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ clipPath: clip(8), background: `${color}18`, border: `1px solid ${color}40`, color }}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Hepsini Sepete Ekle
          </button>
          <Link href={`${BASE}/products/${bundle.products[0]?.id}`}>
            <button className="px-3 py-3 border border-white/10 hover:border-white/25 text-white/30 hover:text-white/60 transition-all" style={{ clipPath: clip(8) }}>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </Link>
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${color}30, transparent)` }} />
    </motion.div>
  );
}

export function BundleDeals() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();

  useEffect(() => {
    fetch(`${BASE}/api/bundles`)
      .then(r => r.json())
      .then(data => setBundles(Array.isArray(data) ? data.filter(b => b.products?.length > 0) : []))
      .catch(() => setBundles([]))
      .finally(() => setLoading(false));
  }, []);

  const handleAddAll = (productIds: number[]) => {
    const sessionId = getSessionId();
    let added = 0;
    const total = productIds.length;
    for (const productId of productIds) {
      addToCart.mutate(
        { data: { sessionId, productId, quantity: 1 } },
        {
          onSuccess: () => {
            added++;
            if (added === total) {
              queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
              toast({ title: "✓ Bundle Sepete Eklendi", description: `${total} ürün sepetinize eklendi!` });
            }
          },
          onError: () => toast({ title: "Hata", description: "Bazı ürünler eklenemedi.", variant: "destructive" }),
        }
      );
    }
  };

  if (loading || bundles.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-8">
      {/* Section header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.3em] mb-1">/// ÖZEL PAKETLER</div>
          <h2 className="font-black text-2xl tracking-wider" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            BUNDLE DEALS
          </h2>
          <p className="text-[11px] font-mono text-white/30 mt-1">
            Birlikte al, daha fazla tasarruf et — uzman seçimi paketler
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 border border-primary/20 bg-primary/5 text-primary text-[9px] font-mono"
          style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
          <Zap className="h-3 w-3 animate-pulse" />
          <span className="font-black uppercase tracking-widest">{bundles.length} Paket</span>
        </div>
      </div>

      {/* Bundle grid */}
      <div className={`grid gap-5 ${bundles.length === 1 ? "grid-cols-1 max-w-lg" : bundles.length === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"}`}>
        {bundles.map(bundle => (
          <BundleCard key={bundle.id} bundle={bundle} onAddAll={handleAddAll} />
        ))}
      </div>
    </section>
  );
}
