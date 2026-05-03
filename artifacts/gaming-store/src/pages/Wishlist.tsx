import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Heart, ShoppingCart, Trash2, ArrowLeft, Share2, Check, Tag, Star, Truck, ArrowUpDown, SortAsc, SortDesc, Search, Gift, Zap, ShoppingBag, Bell } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";
import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const clip = (n: number) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

function WishlistItem({ id, onRemove, searchFilter }: { id: number; onRemove: (id: number) => void; searchFilter?: string }) {
  const { data: product, isLoading } = useGetProduct(id);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const [adding, setAdding] = useState(false);

  if (isLoading) {
    return (
      <div className="h-24 bg-white/4 border border-white/6 animate-pulse" style={{ clipPath: clip(10) }} />
    );
  }
  if (!product) return null;

  // Filter by product name / brand when search is active
  if (searchFilter && searchFilter.trim()) {
    const q = searchFilter.toLowerCase();
    const match = product.name.toLowerCase().includes(q) || (product.brand ?? "").toLowerCase().includes(q);
    if (!match) return null;
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const freeShipping = product.price >= 5000;

  const handleAddToCart = () => {
    setAdding(true);
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${product.name} eklendi.` });
          setTimeout(() => setAdding(false), 1200);
        },
        onError: () => {
          setAdding(false);
          toast({ title: "Hata", description: "Tekrar dene.", variant: "destructive" });
        },
      }
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      className="flex items-center gap-4 bg-[#0d0d0d] border border-white/8 hover:border-primary/25 transition-all duration-200 p-4 group"
      style={{ clipPath: clip(10) }}
    >
      {/* Corner accent */}
      <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-primary/20 group-hover:border-primary/50 transition-colors pointer-events-none" style={{ position: "relative" }} />

      {/* Image */}
      <Link href={`/products/${product.id}`}>
        <div className="w-20 h-20 bg-black/50 flex items-center justify-center shrink-0 cursor-pointer border border-white/5 group-hover:border-white/10 transition-colors" style={{ clipPath: clip(6) }}>
          <img src={product.imageUrl} alt={product.name} className="max-h-full max-w-full object-contain p-2" />
        </div>
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">{product.brand}</div>
          {discount > 0 && (
            <span className="text-[8px] font-black text-white px-1.5 py-px bg-secondary" style={{ clipPath: clip(3) }}>%{discount} İNDİRİM</span>
          )}
        </div>
        <Link href={`/products/${product.id}`}>
          <h3 className="font-bold text-sm text-white/80 hover:text-white transition-colors cursor-pointer line-clamp-1 mt-0.5"
            style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
            {product.name}
          </h3>
        </Link>

        {/* Rating row */}
        <div className="flex items-center gap-1.5 mt-1">
          <div className="flex items-center gap-0.5">
            {Array(5).fill(0).map((_, i) => (
              <Star key={i} className={`h-2.5 w-2.5 ${i < Math.round(product.rating) ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
            ))}
          </div>
          <span className="text-[9px] text-white/25">({product.reviewCount})</span>
          {freeShipping && (
            <span className="flex items-center gap-0.5 text-[8px] text-primary/60 font-mono ml-2">
              <Truck className="h-2.5 w-2.5" /> Ücretsiz Kargo
            </span>
          )}
        </div>

        {/* Price row */}
        <div className="flex items-center gap-2 mt-1.5">
          {discount > 0 && (
            <span className="text-[10px] text-white/30 line-through font-mono">
              {product.originalPrice?.toLocaleString("tr-TR")} ₺
            </span>
          )}
          <span className="font-black font-mono text-primary" style={{ textShadow: "0 0 8px rgba(0,255,65,0.4)" }}>
            {product.price.toLocaleString("tr-TR")} ₺
          </span>
          {discount > 0 && (
            <span className="flex items-center gap-0.5 text-[8px] font-black font-mono px-1.5 py-px text-emerald-400 bg-emerald-400/10 border border-emerald-400/25"
              style={{ clipPath: clip(3) }}>
              ▼ %{discount} DÜŞTÜ
            </span>
          )}
          {product.stock === 0 && (
            <span className="text-[9px] text-secondary font-bold font-mono">• STOK YOK</span>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="text-[9px] text-amber-400 font-bold font-mono">• Son {product.stock} adet!</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleAddToCart}
          disabled={addToCartMutation.isPending || product.stock === 0}
          className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          style={{
            clipPath: clip(5),
            background: adding ? "rgba(0,255,65,0.2)" : "rgba(0,255,65,0.1)",
            border: "1px solid rgba(0,255,65,0.35)",
            color: "#00ff41",
          }}
        >
          <AnimatePresence mode="wait">
            {adding
              ? <motion.span key="added" initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-1"><Check className="h-3 w-3" /> Eklendi</motion.span>
              : <motion.span key="add" initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-1"><ShoppingCart className="h-3 w-3" /> Sepete Ekle</motion.span>}
          </AnimatePresence>
        </button>
        <button
          onClick={() => onRemove(id)}
          className="p-2 text-white/20 hover:text-secondary transition-colors border border-white/8 hover:border-secondary/40"
          style={{ clipPath: clip(5) }}
          title="Favorilerden Çıkar"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

// Total price hook
function WishlistSummary({ ids }: { ids: number[] }) {
  const products = ids.map(id => {
    // We can't call hooks in a map, so this component just shows a placeholder
    return null;
  });
  return null;
}

type SortKey = "added" | "price-asc" | "price-desc" | "name";

export function Wishlist() {
  const { ids, toggle } = useWishlist();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();
  const [shared, setShared] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("added");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [wishSearch, setWishSearch] = useState("");
  const [alertEmail, setAlertEmail] = useState("");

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
              toast({ title: "✓ Tümü Sepete Eklendi", description: `${ids.length} ürün sepete eklendi.` });
            }
          },
        }
      );
    });
  };

  const handleShare = () => {
    const url = `${window.location.origin}/wishlist?shared=${ids.join(",")}`;
    navigator.clipboard.writeText(url);
    setShared(true);
    toast({ title: "✓ Link Kopyalandı", description: "Favoriler listenizin linki panoya kopyalandı." });
    setTimeout(() => setShared(false), 2500);
  };

  const handleClearAll = () => {
    ids.forEach(id => toggle(id));
    toast({ title: "Favoriler temizlendi" });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/products">
          <button className="flex items-center gap-1.5 text-xs text-white/40 hover:text-primary transition-colors font-mono">
            <ArrowLeft className="h-3.5 w-3.5" />
            Geri
          </button>
        </Link>
        <div className="flex items-center gap-3 flex-1">
          <div className="p-2 border border-secondary/30 bg-secondary/10" style={{ clipPath: clip(6) }}>
            <Heart className="h-5 w-5 text-secondary fill-secondary" />
          </div>
          <div className="flex-1">
            <h1 className="font-mono font-black text-2xl tracking-wider text-white">FAVORİLERİM</h1>
            <p className="text-xs text-white/30 mt-0.5 font-mono">
              {ids.length === 0 ? "Henüz favori eklenmedi" : `${ids.length} ürün kaydedildi`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {ids.length > 0 && (
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-2 text-[9px] font-black uppercase tracking-wider border border-white/15 text-white/40 hover:border-primary/40 hover:text-primary transition-all"
                style={{ clipPath: clip(5) }}
                title="Listeyi Paylaş"
              >
                <AnimatePresence mode="wait">
                  {shared
                    ? <motion.span key="ok" initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-1"><Check className="h-3 w-3 text-primary" /> Kopyalandı</motion.span>
                    : <motion.span key="share" initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-1"><Share2 className="h-3 w-3" /> Paylaş</motion.span>}
                </AnimatePresence>
              </button>
            )}
            {ids.length > 1 && (
              <button
                onClick={handleAddAll}
                disabled={addToCartMutation.isPending}
                className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-50 transition-colors shrink-0"
                style={{ clipPath: clip(6) }}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Tümünü Sepete Ekle
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mb-4 border border-white/8 bg-[#0a0a0a] p-3" style={{ clipPath: clip(8) }}>
        <div className="flex items-center gap-2 mb-2">
          <Bell className="h-3.5 w-3.5 text-primary/60" />
          <span className="text-[8px] font-mono text-primary/50 uppercase tracking-widest">/// FİYAT ALARMI</span>
        </div>
        <div className="flex gap-2">
          <input value={alertEmail} onChange={e => setAlertEmail(e.target.value)} placeholder="e-posta@adresiniz.com"
            className="flex-1 px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/70 placeholder:text-white/20 outline-none" />
          <Link href="/products"><button className="px-3 py-2 text-[9px] font-black uppercase tracking-widest text-black bg-primary">Ürün Seç</button></Link>
        </div>
      </div>

      {ids.length > 0 && (
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-white/20" />
            <input
              value={wishSearch}
              onChange={e => setWishSearch(e.target.value)}
              placeholder="Favori listende ara..."
              className="w-full pl-8 pr-3 py-2 text-xs font-mono bg-white/4 border border-white/8 focus:border-primary/30 text-white/60 placeholder:text-white/20 outline-none transition-colors"
              style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}
            />
          </div>
          {wishSearch && (
            <button onClick={() => setWishSearch("")} className="text-[8px] font-mono text-white/25 hover:text-secondary transition-colors">✕ Temizle</button>
          )}
        </div>
      )}

      {/* Wishlist stats strip */}
      {ids.length > 2 && (
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: "Toplam Ürün", value: `${ids.length} ürün`, icon: "🎮", color: "#00ff41" },
            { label: "Favori Listesi", value: "Aktif", icon: "❤️", color: "#ef4444" },
            { label: "Hızlı Aksiyon", value: "Tümünü Ekle →", icon: "⚡", color: "#f59e0b" },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="flex items-center gap-2 px-3 py-2 border border-white/6 bg-white/2 hover:border-white/12 transition-colors"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              <span className="text-base shrink-0">{icon}</span>
              <div className="min-w-0">
                <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest">{label}</div>
                <div className="text-[10px] font-black font-mono truncate" style={{ color }}>{value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {ids.length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="text-[9px] font-mono text-white/25 uppercase tracking-widest flex items-center gap-1">
            <ArrowUpDown className="h-2.5 w-2.5" /> Sırala:
          </span>
          {([
            { k: "added" as SortKey, label: "Eklenme" },
            { k: "price-asc" as SortKey, label: "Fiyat ↑", icon: SortAsc },
            { k: "price-desc" as SortKey, label: "Fiyat ↓", icon: SortDesc },
            { k: "name" as SortKey, label: "İsim A-Z" },
          ]).map(({ k, label }) => (
            <button key={k} onClick={() => setSortKey(k)}
              className="text-[9px] font-mono font-black uppercase tracking-wider px-2 py-1 transition-all"
              style={{
                clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                background: sortKey === k ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${sortKey === k ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`,
                color: sortKey === k ? "#00ff41" : "rgba(255,255,255,0.3)",
              }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {ids.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-white/8"
          style={{ clipPath: clip(16) }}
        >
          <Heart className="h-16 w-16 text-white/8 mb-4" />
          <h3 className="font-mono font-black text-xl text-white/25 mb-2">Favori Listeniz Boş</h3>
          <p className="text-sm text-white/15 mb-6 max-w-xs">Beğendiğin ürünleri kaydetmek için ürün kartındaki kalp ikonuna tıkla.</p>
          <div className="flex gap-3 justify-center flex-wrap mb-4">
            {["RTX 4090", "Ryzen 9", "DDR5 RAM", "Gaming Monitor"].map(hint => (
              <Link key={hint} href={`/products?search=${encodeURIComponent(hint)}`}>
                <span className="text-[9px] font-mono text-white/20 hover:text-primary/60 border border-white/8 hover:border-primary/20 px-2 py-1 transition-all cursor-pointer"
                  style={{ clipPath: clip(3) }}>
                  {hint}
                </span>
              </Link>
            ))}
          </div>
          <Link href="/products">
            <button className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
              style={{ clipPath: clip(8) }}>
              Ürünleri İncele
            </button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {/* Info bar */}
          <div className="flex items-center justify-between py-2 mb-2">
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-mono text-white/25 uppercase tracking-widest">{ids.length} ürün</span>
              <div className="w-px h-3 bg-white/10" />
              <span className="text-[9px] font-mono text-white/20">Fiyatlar anlık değişebilir</span>
            </div>
            {ids.length > 1 && (
              <button onClick={handleClearAll}
                className="text-[9px] font-mono text-secondary/50 hover:text-secondary transition-colors">
                Listeyi Temizle
              </button>
            )}
          </div>

          <AnimatePresence>
            {(sortKey === "added" ? ids : [...ids])
              .map((id) => (
                <WishlistItem key={id} id={id} onRemove={toggle} searchFilter={wishSearch} />
              ))}
          </AnimatePresence>
          {wishSearch.trim() && (
            <div className="text-center py-4 text-white/20 text-xs font-mono">
              "<span className="text-white/35">{wishSearch}</span>" için sonuç — ürün yüklendikten sonra görünür.{" "}
              <button onClick={() => setWishSearch("")} className="text-primary/50 hover:text-primary transition-colors">Temizle</button>
            </div>
          )}

          {/* ── Favori Listesi Özeti ── */}
          {ids.length >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-4 border border-white/8 bg-[#0a0a0a] p-4"
              style={{ clipPath: clip(10) }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">/// LİSTE ÖZETİ</div>
                <div className="flex items-center gap-1">
                  <Gift className="h-3 w-3 text-secondary/50" />
                  <span className="text-[8px] font-mono text-secondary/40">Hediye fırsatı</span>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Ürün Sayısı", value: `${ids.length}`, icon: ShoppingBag, color: "#00ff41" },
                  { label: "Kupon Tasarrufu", value: "%10", icon: Tag, color: "#f59e0b" },
                  { label: "Flash Fırsat", value: "Kontrol Et", icon: Zap, color: "#3b82f6" },
                  { label: "Kargo", value: "ÜCRETSİZ", icon: Truck, color: "#a78bfa" },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="flex flex-col gap-1 p-2.5 border border-white/5 bg-white/2 text-center" style={{ clipPath: clip(4) }}>
                    <Icon className="h-3 w-3 mx-auto" style={{ color }} />
                    <div className="text-[10px] font-black font-mono" style={{ color }}>{value}</div>
                    <div className="text-[7px] text-white/20 uppercase tracking-wider">{label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-primary/5 border border-primary/15" style={{ clipPath: clip(4) }}>
                <span className="text-primary text-xs shrink-0">💡</span>
                <span className="text-[8px] font-mono text-primary/50">
                  <span className="font-black text-primary">TEKDEN10</span> kupon koduyla tüm ürünlerde %10 indirim kazanabilirsin
                </span>
              </div>
            </motion.div>
          )}

          {/* Bottom CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="pt-4 mt-4 border-t border-white/6 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 text-[9px] font-mono text-white/20">
              <Tag className="h-3 w-3" />
              <span>Kupon için <Link href="/deals"><span className="text-primary/60 hover:text-primary cursor-pointer transition-colors">Fırsatlar</span></Link> sayfasını ziyaret et</span>
            </div>
            <Link href="/cart">
              <button className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider border border-primary/25 text-primary/70 hover:border-primary/50 hover:text-primary transition-all"
                style={{ clipPath: clip(6) }}>
                <ShoppingCart className="h-3.5 w-3.5" /> Sepete Git
              </button>
            </Link>
          </motion.div>
        </div>
      )}
    </div>
  );
}
