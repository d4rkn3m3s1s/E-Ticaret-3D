import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, ShoppingCart, Star, ChevronRight, Flame, Tag, Timer, TrendingDown, Bell } from "lucide-react";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (n: number) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");

function useCountdown(endsAt: string | null) {
  const [secs, setSecs] = useState(() => {
    if (!endsAt) return 0;
    return Math.max(0, Math.floor((new Date(endsAt).getTime() - Date.now()) / 1000));
  });
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  const h = Math.floor(secs / 3600).toString().padStart(2, "0");
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return { h, m, s, expired: secs === 0 };
}

function CountdownDigit({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-col items-center">
      <span className="font-mono font-black text-2xl leading-none px-2.5 py-1.5 bg-black/70 border border-primary/30 min-w-[3rem] text-center text-primary"
        style={{ clipPath: clip(4) }}>
        {value}
      </span>
      <span className="text-[7px] font-mono text-white/25 mt-1 uppercase">{label}</span>
    </span>
  );
}

function FlashSaleCard({ sale }: { sale: any }) {
  const { h, m, s, expired } = useCountdown(sale.endTime);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!sale.productId) return;
    setAdding(true);
    const sessionId = getSessionId();
    addToCart.mutate(
      { data: { sessionId, productId: sale.productId, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi!", description: `${sale.productName} sepetinize eklendi.` });
          setTimeout(() => setAdding(false), 1200);
        },
        onError: () => {
          setAdding(false);
          toast({ title: "Hata", description: "Tekrar deneyin.", variant: "destructive" });
        },
      }
    );
  };

  const discountPct = sale.originalPrice
    ? Math.round(((sale.originalPrice - sale.salePrice) / sale.originalPrice) * 100)
    : sale.discountPercent ?? 0;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
      <Link href={sale.productId ? `/products/${sale.productId}` : "#"}>
        <div className={`group relative flex flex-col bg-[#0d0d0d] border transition-all duration-300 overflow-hidden h-full
          ${expired ? "border-white/8 opacity-60" : "border-white/10 hover:border-primary/60"}`}
          style={{ clipPath: clip(12) }}>
          {/* Corner glow */}
          <div className="absolute top-0 right-0 w-[12px] h-[12px] border-t-[2px] border-r-[2px] border-primary/50 z-20 pointer-events-none group-hover:border-primary transition-colors" />
          <div className="absolute bottom-0 left-0 w-[12px] h-[12px] border-b-[2px] border-l-[2px] border-primary/20 z-20 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

          {/* Discount badge */}
          {discountPct > 0 && !expired && (
            <div className="absolute top-3 left-3 z-30 px-2 py-1 bg-red-500 text-white font-black text-xs font-mono"
              style={{ clipPath: clip(4) }}>
              -%{discountPct}
            </div>
          )}

          {expired && (
            <div className="absolute top-3 left-3 z-30 px-2 py-1 bg-white/10 text-white/40 font-black text-xs font-mono"
              style={{ clipPath: clip(4) }}>
              SONA ERDİ
            </div>
          )}

          {/* Flash badge */}
          <div className="absolute top-3 right-3 z-30 flex items-center gap-1 px-1.5 py-0.5 bg-black/80 border border-primary/30"
            style={{ clipPath: clip(4) }}>
            <Zap className="h-2.5 w-2.5 text-primary" />
            <span className="text-[8px] font-mono font-black text-primary">FLASH</span>
          </div>

          {/* Viewing count social proof */}
          {!expired && (
            <div className="absolute bottom-3 left-3 z-30 flex items-center gap-1 px-1.5 py-0.5 bg-black/85 border border-white/10"
              style={{ clipPath: clip(3) }}>
              <div className="w-1 h-1 rounded-full bg-red-400 animate-pulse shrink-0" />
              <span className="text-[7px] font-mono text-white/50">
                {(Math.floor(Math.random() * 40) + 8 + (sale.productId ?? 0) % 30)} kişi bakıyor
              </span>
            </div>
          )}

          {/* Product image */}
          <div className="relative overflow-hidden bg-black/50" style={{ aspectRatio: "16/9" }}>
            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.05)_3px,rgba(0,0,0,0.05)_4px)] z-10 pointer-events-none" />
            {sale.productImage ? (
              <img src={sale.productImage} alt={sale.productName} className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Zap className="h-16 w-16 text-primary/10" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-4 flex flex-col flex-1 gap-3">
            <div>
              {sale.productBrand && <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-1">{sale.productBrand}</div>}
              <div className="font-bold text-sm text-white/80 group-hover:text-white transition-colors line-clamp-2"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                {sale.productName ?? sale.name ?? "Flash Ürün"}
              </div>
            </div>

            {/* Pricing */}
            <div className="flex items-end gap-2">
              <div className="font-mono font-black text-2xl text-primary">
                {fmt(sale.salePrice ?? sale.price ?? 0)} ₺
              </div>
              {(sale.originalPrice ?? sale.originalPrice) && (
                <div className="font-mono text-sm text-white/25 line-through mb-0.5">
                  {fmt(sale.originalPrice)} ₺
                </div>
              )}
            </div>

            {/* Countdown */}
            {!expired && (
              <div className="flex items-center gap-1.5">
                <Timer className="h-3 w-3 text-white/30" />
                <span className="text-[8px] font-mono text-white/25 uppercase">Bitiş:</span>
                <div className="flex items-center gap-1">
                  <CountdownDigit value={h} label="SA" />
                  <span className="text-white/40 font-black mb-4">:</span>
                  <CountdownDigit value={m} label="DK" />
                  <span className="text-white/40 font-black mb-4">:</span>
                  <CountdownDigit value={s} label="SN" />
                </div>
              </div>
            )}

            {/* Stock bar */}
            {sale.stock !== undefined && (
              <div>
                <div className="flex justify-between text-[8px] font-mono text-white/25 mb-1">
                  <span>Stok</span>
                  <span className={sale.stock <= 5 ? "text-red-400" : "text-white/35"}>{sale.stock} adet kaldı</span>
                </div>
                <div className="h-1 bg-white/6 rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all duration-500 rounded-full"
                    style={{ width: `${Math.min(100, (sale.stock / 50) * 100)}%` }} />
                </div>
              </div>
            )}

            {/* Add to cart */}
            <button
              onClick={handleAddToCart}
              disabled={adding || expired || !sale.productId}
              className="mt-auto w-full flex items-center justify-center gap-2 py-2.5 font-mono font-black text-xs uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: expired ? "rgba(255,255,255,0.04)" : "rgba(0,255,65,0.12)",
                border: expired ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(0,255,65,0.35)",
                color: expired ? "rgba(255,255,255,0.3)" : "#00ff41",
                clipPath: clip(6),
              }}
            >
              {adding ? (
                <div className="w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              ) : (
                <ShoppingCart className="h-3.5 w-3.5" />
              )}
              {adding ? "Ekleniyor..." : expired ? "Sona Erdi" : "Sepete Ekle"}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function FlashSalesPage() {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/flash-sales`);
      if (r.ok) {
        const data = await r.json();
        setSales(Array.isArray(data) ? data : data.sales ?? []);
      }
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const activeCount = sales.filter(s => {
    if (!s.endTime) return s.active;
    return s.active && new Date(s.endTime) > new Date();
  }).length;

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Hero section */}
      <div className="relative overflow-hidden border-b border-white/6">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/6 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,255,65,0.05),transparent)] pointer-events-none" />

        {/* Scan lines */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.03)_3px,rgba(0,0,0,0.03)_4px)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex items-center gap-2 text-[9px] font-mono text-white/25 uppercase tracking-widest mb-4">
            <Link href="/" className="hover:text-primary transition-colors">Ana Sayfa</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-primary">Flash Satışlar</span>
          </div>

          <div className="flex items-end justify-between flex-wrap gap-6">
            <div>
              <div className="text-[8px] text-primary/60 uppercase tracking-[0.4em] mb-2">/// SINIRLI SÜRE FIRSATLARI</div>
              <h1 className="font-black text-5xl tracking-wider mb-2" style={{ fontFamily: "'Orbitron',sans-serif" }}>
                FLASH <span className="text-primary">SATIŞLAR</span>
              </h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1.5 px-3 py-1.5 border border-primary/30 bg-primary/6"
                  style={{ clipPath: clip(6) }}>
                  <Zap className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono font-black text-xs text-primary">{activeCount} AKTİF FIRSAT</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 border border-white/8"
                  style={{ clipPath: clip(6) }}>
                  <Flame className="h-3.5 w-3.5 text-orange-400" />
                  <span className="font-mono text-xs text-white/40">Fırsatlar sınırlı stokla</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[9px] font-mono text-white/25 uppercase mb-2">Mevcut Kampanyalar</div>
              <div className="font-mono font-black text-4xl text-primary">{sales.length}</div>
              <div className="text-[9px] text-white/20 font-mono mt-1">toplam kampanya</div>
            </div>
          </div>
        </div>
      </div>

      {/* Info strip */}
      <div className="border-b border-white/6 bg-[#080808]">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-8 overflow-x-auto">
          {[
            { icon: Zap, text: "Anlık İndirimler", color: "#00ff41" },
            { icon: Clock, text: "Sınırlı Süre", color: "#f59e0b" },
            { icon: Tag, text: "%70'e Kadar İndirim", color: "#ef4444" },
            { icon: TrendingDown, text: "En Düşük Fiyatlar", color: "#3b82f6" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 whitespace-nowrap">
              <item.icon className="h-3.5 w-3.5 shrink-0" style={{ color: item.color }} />
              <span className="text-[10px] font-mono text-white/40">{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Savings Stats Bar */}
      {!loading && sales.length > 0 && (() => {
        const expired = sales.filter(s => s.endTime && new Date(s.endTime) <= new Date()).length;
        const discounts = sales.map(s => s.discountPercent ?? (s.originalPrice && s.salePrice ? Math.round((s.originalPrice - s.salePrice) / s.originalPrice * 100) : 0));
        const maxDiscount = discounts.length ? Math.max(...discounts) : 0;
        const avgDiscount = discounts.length ? Math.round(discounts.reduce((a, b) => a + b, 0) / discounts.length) : 0;
        const totalSavings = sales.reduce((acc, s) => {
          const orig = s.originalPrice ?? 0;
          const sale = s.salePrice ?? s.flashPrice ?? 0;
          return acc + Math.max(0, orig - sale);
        }, 0);
        const statsBar = [
          { label: "Toplam Kampanya", value: sales.length, color: "#00ff41" },
          { label: "Aktif", value: activeCount, color: "#22c55e" },
          { label: "Sona Eren", value: expired, color: "#6b7280" },
          { label: "Maks İndirim", value: `%${maxDiscount}`, color: "#ef4444" },
          { label: "Ort. İndirim", value: `%${avgDiscount}`, color: "#f59e0b" },
          { label: "Toplam Tasarruf", value: totalSavings > 0 ? `${(totalSavings / 1000).toFixed(0)}K ₺` : "—", color: "#a78bfa" },
        ];
        return (
          <div className="border-b border-white/6 bg-[#060606]">
            <div className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-3 md:grid-cols-6 gap-3">
              {statsBar.map(s => (
                <div key={s.label} className="text-center">
                  <div className="font-mono font-black text-lg" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="max-w-7xl mx-auto px-6 py-10">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[420px] border border-white/6 bg-white/2 animate-pulse" style={{ clipPath: clip(12) }} />
            ))}
          </div>
        ) : sales.length === 0 ? (
          <div className="py-32 text-center">
            <Zap className="h-16 w-16 text-white/6 mx-auto mb-4" />
            <div className="font-black text-2xl text-white/10 mb-2" style={{ fontFamily: "'Orbitron',sans-serif" }}>
              AKTİF FLASH SATIŞ YOK
            </div>
            <div className="text-white/20 font-mono text-sm mb-6">Yeni fırsatlar için takipte kalın!</div>
            <Link href="/deals">
              <button className="px-6 py-3 font-mono font-black text-xs uppercase tracking-widest text-primary border border-primary/30 hover:bg-primary/10 transition-colors"
                style={{ clipPath: clip(8) }}>
                Tüm Fırsatlara Bak
              </button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-400" />
                <h2 className="font-black text-lg tracking-wider" style={{ fontFamily: "'Orbitron',sans-serif" }}>
                  AKTIF FIRSATLAR
                </h2>
              </div>
              <div className="text-[10px] font-mono text-white/25">{sales.length} kampanya</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence>
                {sales.map((sale, i) => (
                  <motion.div
                    key={sale.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                  >
                    <FlashSaleCard sale={sale} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}

        {/* Flash Sales Stats Strip */}
        {sales.length > 0 && (() => {
          const totalSavings = sales.reduce((acc: number, s: any) => {
            if (s.originalPrice && s.salePrice) return acc + (s.originalPrice - s.salePrice);
            return acc;
          }, 0);
          const maxDiscount = sales.reduce((max: number, s: any) => {
            const d = s.originalPrice ? Math.round(((s.originalPrice - s.salePrice) / s.originalPrice) * 100) : (s.discountPercent ?? 0);
            return Math.max(max, d);
          }, 0);
          const expired = sales.filter((s: any) => s.endTime && new Date(s.endTime) <= new Date()).length;
          return (
            <div className="mt-10 mb-2 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Aktif Kampanya", value: String(activeCount), icon: Zap, color: "#00ff41" },
                { label: "Max İndirim", value: `%${maxDiscount}`, icon: TrendingDown, color: "#ef4444" },
                { label: "Tahmini Tasarruf", value: totalSavings > 0 ? `${Math.round(totalSavings).toLocaleString("tr-TR")} ₺` : "—", icon: Tag, color: "#f59e0b" },
                { label: "Sona Eren", value: String(expired), icon: Timer, color: "#94a3b8" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="flex items-center gap-3 p-4 border border-white/6 bg-[#0a0a0a]" style={{ clipPath: clip(8) }}>
                  <div className="p-2 border shrink-0" style={{ borderColor: `${color}30`, background: `${color}10`, clipPath: clip(4) }}>
                    <Icon className="h-3.5 w-3.5" style={{ color }} />
                  </div>
                  <div>
                    <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest">{label}</div>
                    <div className="font-black text-base mt-0.5" style={{ color }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}

        {/* Notify strip */}
        <div className="mt-12 border border-primary/20 bg-primary/4 p-6 flex items-center justify-between flex-wrap gap-4"
          style={{ clipPath: clip(12) }}>
          <div className="flex items-center gap-4">
            <div className="p-3 border border-primary/30 bg-primary/8" style={{ clipPath: clip(6) }}>
              <Bell className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="font-black text-sm text-primary" style={{ fontFamily: "'Orbitron',sans-serif" }}>
                FIRSATLARI KAÇIRMA
              </div>
              <div className="text-[11px] text-white/40 font-mono mt-0.5">Yeni flash satışlar başladığında seni haberdar edelim</div>
            </div>
          </div>
          <Link href="/">
            <button className="px-5 py-2.5 font-mono font-black text-xs uppercase tracking-widest text-primary border border-primary/30 hover:bg-primary/10 transition-colors"
              style={{ clipPath: clip(6) }}>
              Bültenimize Katıl
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
