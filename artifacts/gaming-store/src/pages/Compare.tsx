import { Link } from "wouter";
import { useCompare } from "@/hooks/useCompare";
import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, GitCompare, ArrowLeft, X as XIcon, Trophy, TrendingUp } from "lucide-react";
import { Product } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend, ResponsiveContainer, Tooltip } from "recharts";

function useProductData(id: number | undefined) {
  return useGetProduct(id!, { query: { enabled: !!id } as any });
}

const COMPARE_SPECS = [
  { key: "Fiyat", render: (p: Product) => `${p.price.toLocaleString("tr-TR")} ₺`, highlight: true, winLow: true },
  { key: "Marka", render: (p: Product) => p.brand, highlight: false, winLow: false },
  { key: "Stok", render: (p: Product) => p.stock > 0 ? `${p.stock} adet` : "Stok Yok", highlight: false, winLow: false },
  { key: "Puan", render: (p: Product) => `${p.rating.toFixed(1)} / 5 (${p.reviewCount})`, highlight: false, winLow: false, winHigh: "rating" },
  { key: "Yeni Ürün", render: (p: Product) => p.newArrival ? "✓ Evet" : "—", highlight: false, winLow: false },
];

export function Compare() {
  const { ids, clear } = useCompare();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const { data: p1 } = useProductData(ids[0]);
  const { data: p2 } = useProductData(ids[1]);
  const { data: p3 } = useProductData(ids[2]);
  const products = [p1, p2, p3].filter(Boolean) as Product[];

  const handleAddToCart = (product: Product) => {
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

  if (ids.length < 2) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <GitCompare className="h-16 w-16 text-white/10 mx-auto mb-4" />
        <h2 className="font-mono font-black text-xl text-white/30 mb-2">Karşılaştırmak için en az 2 ürün seçin</h2>
        <p className="text-sm text-white/20 mb-6">Ürün kartlarındaki karşılaştırma butonuna tıklayın.</p>
        <Link href="/products">
          <button className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
            style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
            Ürünleri İncele
          </button>
        </Link>
      </div>
    );
  }

  const colWidth = ids.length === 2 ? "w-1/2" : "w-1/3";

  // Determine best-value product (lowest price) and best-rated
  const minPrice = Math.min(...products.map(p => p.price));
  const maxRating = Math.max(...products.map(p => p.rating));
  const bestValueId = products.find(p => p.price === minPrice)?.id;
  const bestRatedId = products.find(p => p.rating === maxRating)?.id;
  const savings = products.length >= 2
    ? Math.max(...products.map(p => p.price)) - Math.min(...products.map(p => p.price))
    : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/products">
            <button className="flex items-center gap-1.5 text-xs text-white/40 hover:text-primary transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" /> Geri
            </button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 border border-primary/30 bg-primary/8"
              style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
              <GitCompare className="h-5 w-5 text-primary" />
            </div>
            <h1 className="font-mono font-black text-2xl tracking-wider text-primary">ÜRÜN KARŞILAŞTIRMA</h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {savings > 0 && (
            <div className="text-[10px] font-mono text-white/30">
              Fiyat farkı: <span className="text-secondary font-black">{savings.toLocaleString("tr-TR")} ₺</span>
            </div>
          )}
          <button onClick={clear} className="text-xs text-white/30 hover:text-secondary transition-colors font-mono">
            Listeyi Temizle
          </button>
        </div>
      </div>

      {/* Winner badges */}
      {products.length >= 2 && (
        <div className="flex gap-3 mb-6 flex-wrap">
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-3 py-1.5 border border-primary/30 bg-primary/6"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            <Trophy className="h-3 w-3 text-primary" />
            <span className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">En İyi Değer:</span>
            <span className="text-[10px] font-bold text-white/70">
              {products.find(p => p.id === bestValueId)?.name.split(" ").slice(0, 3).join(" ")}
            </span>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex items-center gap-2 px-3 py-1.5 border border-amber-500/30 bg-amber-500/6"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            <TrendingUp className="h-3 w-3 text-amber-400" />
            <span className="text-[9px] font-mono font-black text-amber-400/70 uppercase tracking-widest">En Yüksek Puan:</span>
            <span className="text-[10px] font-bold text-white/70">
              {products.find(p => p.id === bestRatedId)?.name.split(" ").slice(0, 3).join(" ")}
            </span>
          </motion.div>
        </div>
      )}

      {/* Radar Chart Comparison */}
      {products.length >= 2 && (() => {
        const maxPrice = Math.max(...products.map(p => p.price), 1);
        const maxRating = 5;
        const maxReviews = Math.max(...products.map(p => p.reviewCount), 1);
        const maxStock = Math.max(...products.map(p => p.stock), 1);
        const COLORS = ["#00ff41", "#3b82f6", "#f59e0b"];
        const radarData = [
          { subject: "Fiyat Değeri", fullMark: 100, ...Object.fromEntries(products.map((p, i) => [p.name.slice(0,12), Math.round((1 - p.price / maxPrice) * 100)])) },
          { subject: "Puan", fullMark: 100, ...Object.fromEntries(products.map((p, i) => [p.name.slice(0,12), Math.round((p.rating / maxRating) * 100)])) },
          { subject: "Yorum", fullMark: 100, ...Object.fromEntries(products.map((p, i) => [p.name.slice(0,12), Math.round((p.reviewCount / maxReviews) * 100)])) },
          { subject: "Stok", fullMark: 100, ...Object.fromEntries(products.map((p, i) => [p.name.slice(0,12), Math.round((p.stock / maxStock) * 100)])) },
          { subject: "Yeni", fullMark: 100, ...Object.fromEntries(products.map((p, i) => [p.name.slice(0,12), p.newArrival ? 100 : 30])) },
        ];
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="mb-6 border border-white/8 bg-[#090909] p-5"
            style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
            <div className="text-[8px] text-white/30 font-mono uppercase tracking-widest mb-3">/// PERFORMANS RADAR ANALİZİ</div>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 10, fontFamily: "monospace" }} />
                <Tooltip contentStyle={{ background: "#0d0d0d", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0, fontSize: 10 }} />
                {products.map((p, i) => (
                  <Radar key={p.id} name={p.name.split(" ").slice(0,3).join(" ")} dataKey={p.name.slice(0,12)} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.12} strokeWidth={1.5} />
                ))}
                <Legend wrapperStyle={{ fontSize: 9, fontFamily: "monospace" }} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        );
      })()}

      <div className="border border-white/8 bg-[#090909] overflow-hidden"
        style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>

        {/* Product images row */}
        <div className="flex border-b border-white/6">
          <div className="w-40 shrink-0 border-r border-white/6 p-4 flex items-center">
            <span className="text-[9px] font-mono text-white/25 uppercase tracking-widest">/// ÜRÜN</span>
          </div>
          {products.map((p) => (
            <div key={p.id} className={`${colWidth} flex-1 border-r border-white/6 last:border-0 p-6 flex flex-col items-center gap-3 relative`}
              style={{ background: p.id === bestValueId ? "rgba(0,255,65,0.03)" : "transparent" }}>
              {/* Winner crown */}
              {p.id === bestValueId && (
                <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 bg-primary/15 border border-primary/30"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                  <Trophy className="h-2.5 w-2.5 text-primary" />
                  <span className="text-[8px] font-mono font-black text-primary uppercase">En İyi Değer</span>
                </div>
              )}
              {p.id === bestRatedId && p.id !== bestValueId && (
                <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 bg-amber-500/15 border border-amber-500/30"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                  <TrendingUp className="h-2.5 w-2.5 text-amber-400" />
                  <span className="text-[8px] font-mono font-black text-amber-400 uppercase">En İyi Puan</span>
                </div>
              )}
              <div className="relative w-full aspect-square max-w-[160px] bg-black/50 flex items-center justify-center">
                <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.04)_3px,rgba(0,0,0,0.04)_4px)]" />
                <img src={p.imageUrl} alt={p.name} className="max-h-full max-w-full object-contain p-3 relative z-10" />
              </div>
              <div className="text-center">
                <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">{p.brand}</div>
                <h3 className="font-bold text-sm text-white/85 mt-0.5 leading-tight"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* Core comparison rows */}
        {COMPARE_SPECS.map((spec, si) => (
          <div key={spec.key} className={`flex border-b border-white/5 ${si % 2 === 0 ? "bg-white/2" : ""}`}>
            <div className="w-40 shrink-0 border-r border-white/6 px-4 py-3 flex items-center">
              <span className="text-[10px] font-bold text-white/35 uppercase tracking-wider">{spec.key}</span>
            </div>
            {products.map((p) => {
              const isBestValue = spec.winLow && p.id === bestValueId;
              const isBestRated = (spec as any).winHigh === "rating" && p.id === bestRatedId;
              const isWinner = isBestValue || isBestRated;
              return (
                <div key={p.id} className={`${colWidth} flex-1 border-r border-white/5 last:border-0 px-6 py-3 flex items-center gap-2`}
                  style={{ background: isWinner ? "rgba(0,255,65,0.04)" : "transparent" }}>
                  <span className={`text-sm font-bold ${spec.highlight ? "font-mono" : ""}`}
                    style={{
                      color: spec.highlight ? (isBestValue ? "#00ff41" : "rgba(255,255,255,0.5)") : "rgba(255,255,255,0.7)",
                      textShadow: isBestValue && spec.highlight ? "0 0 8px rgba(0,255,65,0.4)" : "none",
                    }}>
                    {spec.render(p)}
                  </span>
                  {isBestValue && <Trophy className="h-3 w-3 text-primary/60 shrink-0" />}
                  {isBestRated && <TrendingUp className="h-3 w-3 text-amber-400/60 shrink-0" />}
                </div>
              );
            })}
          </div>
        ))}

        {/* Dynamic specs from product.specs */}
        {(() => {
          const allKeys = new Set<string>();
          products.forEach((p) => {
            if (p.specs && typeof p.specs === "object") {
              Object.keys(p.specs as Record<string, string>).forEach((k) => allKeys.add(k));
            }
          });
          return Array.from(allKeys).map((key, si) => (
            <div key={key} className={`flex border-b border-white/5 ${si % 2 !== 0 ? "bg-white/2" : ""}`}>
              <div className="w-40 shrink-0 border-r border-white/6 px-4 py-3 flex items-center">
                <span className="text-[10px] font-bold text-white/35 uppercase tracking-wider">{key}</span>
              </div>
              {products.map((p) => {
                const val = (p.specs as Record<string, string>)?.[key];
                const hasValue = !!val;
                return (
                  <div key={p.id} className={`${colWidth} flex-1 border-r border-white/5 last:border-0 px-6 py-3 flex items-center gap-1.5`}>
                    {hasValue
                      ? <span className="text-xs text-white/65">{val}</span>
                      : <XIcon className="h-3 w-3 text-white/15" />
                    }
                  </div>
                );
              })}
            </div>
          ));
        })()}

        {/* Add to cart row */}
        <div className="flex bg-primary/3">
          <div className="w-40 shrink-0 border-r border-white/6 px-4 py-4 flex items-center">
            <span className="text-[9px] font-mono text-white/25 uppercase tracking-widest">/// SATIN AL</span>
          </div>
          {products.map((p) => (
            <div key={p.id} className={`${colWidth} flex-1 border-r border-white/6 last:border-0 px-6 py-4 flex items-center`}>
              <button
                onClick={() => handleAddToCart(p)}
                disabled={p.stock === 0}
                className="flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-colors"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Sepete Ekle
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Karar Yardımcısı ── */}
      {products.length >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-6 border border-white/8 bg-[#090909] p-5"
          style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}
        >
          <div className="text-[8px] text-white/30 font-mono uppercase tracking-widest mb-4">/// KARAR YARDIMCISI</div>
          <div className="grid grid-cols-3 gap-4">
            {/* Bütçe Dostu */}
            <div className="space-y-2">
              <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest flex items-center gap-1.5">
                <span style={{ color: "#00ff41" }}>💰</span> Bütçe Dostu
              </div>
              <div className="border border-primary/20 bg-primary/4 p-3" style={{ clipPath: "polygon(0 0,calc(100%-6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100%-6px))" }}>
                <div className="text-[9px] font-black font-mono text-white/70 mb-0.5">
                  {products.find(p => p.id === bestValueId)?.name.split(" ").slice(0,4).join(" ")}
                </div>
                <div className="text-[11px] font-black font-mono" style={{ color: "#00ff41" }}>
                  {products.find(p => p.id === bestValueId)?.price.toLocaleString("tr-TR")} ₺
                </div>
                <div className="text-[7px] text-white/25 mt-1">
                  {savings > 0 ? `${savings.toLocaleString("tr-TR")} ₺ tasarruf` : "En uygun fiyat"}
                </div>
              </div>
            </div>
            {/* En Yüksek Puan */}
            <div className="space-y-2">
              <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest flex items-center gap-1.5">
                <span style={{ color: "#f59e0b" }}>⭐</span> En Yüksek Puan
              </div>
              <div className="border border-amber-500/20 bg-amber-500/4 p-3" style={{ clipPath: "polygon(0 0,calc(100%-6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100%-6px))" }}>
                <div className="text-[9px] font-black font-mono text-white/70 mb-0.5">
                  {products.find(p => p.id === bestRatedId)?.name.split(" ").slice(0,4).join(" ")}
                </div>
                <div className="text-[11px] font-black font-mono text-amber-400">
                  ★ {products.find(p => p.id === bestRatedId)?.rating.toFixed(1)}
                </div>
                <div className="text-[7px] text-white/25 mt-1">
                  {products.find(p => p.id === bestRatedId)?.reviewCount} kullanıcı yorumu
                </div>
              </div>
            </div>
            {/* Genel Öneri */}
            <div className="space-y-2">
              <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest flex items-center gap-1.5">
                <span style={{ color: "#a78bfa" }}>🏆</span> Genel Öneri
              </div>
              <div className="border border-purple-500/20 bg-purple-500/4 p-3" style={{ clipPath: "polygon(0 0,calc(100%-6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100%-6px))" }}>
                {(() => {
                  const scored = products.map(p => ({
                    ...p,
                    score: Math.round(
                      (1 - p.price / Math.max(...products.map(x => x.price), 1)) * 40 +
                      (p.rating / 5) * 40 +
                      (p.reviewCount / Math.max(...products.map(x => x.reviewCount), 1)) * 20
                    )
                  }));
                  const best = scored.reduce((a, b) => a.score > b.score ? a : b);
                  return (
                    <>
                      <div className="text-[9px] font-black font-mono text-white/70 mb-0.5">
                        {best.name.split(" ").slice(0,4).join(" ")}
                      </div>
                      <div className="text-[11px] font-black font-mono text-purple-400">
                        Skor: {best.score}/100
                      </div>
                      <div className="text-[7px] text-white/25 mt-1">Fiyat + Puan + Popülerlik</div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
